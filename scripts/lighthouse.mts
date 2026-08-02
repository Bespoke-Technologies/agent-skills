import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const host = "127.0.0.1";
const sitePort = 4174;
const routes = ["/", "/skills", "/skills/bespoke-quality-workflow"] as const;
const categories = ["performance", "accessibility", "best-practices", "seo"] as const;
const threshold = 0.95;

async function availablePort(): Promise<number> {
  return new Promise((resolvePort, rejectPort) => {
    const server = createServer();
    server.on("error", rejectPort);
    server.listen(0, host, () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close();
        rejectPort(new Error("Could not allocate a Chromium debugging port"));
        return;
      }
      server.close(() => resolvePort(address.port));
    });
  });
}

async function waitForSite(url: string): Promise<void> {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // The production server is still starting.
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 250));
  }
  throw new Error(`Production server did not become ready at ${url}`);
}

function stopProcessTree(pid: number | undefined): void {
  if (!pid) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(pid), "/t", "/f"], { stdio: "ignore" });
    return;
  }
  process.kill(-pid, "SIGTERM");
}

const server = spawn(
  process.platform === "win32" ? (process.env.ComSpec ?? "cmd.exe") : "sh",
  process.platform === "win32"
    ? ["/d", "/s", "/c", `corepack pnpm --filter @bas/site start --port ${sitePort}`]
    : ["-lc", `corepack pnpm --filter @bas/site start --port ${sitePort}`],
  {
    cwd: root,
    detached: process.platform !== "win32",
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let serverError = "";
server.stderr?.on("data", (chunk) => {
  serverError += String(chunk);
});

let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
try {
  await waitForSite(`http://${host}:${sitePort}/`);
  const reports: Array<{ route: string; scores: Record<string, number> }> = [];
  const reportRoot = resolve(root, ".lighthouseci");
  await mkdir(reportRoot, { recursive: true });

  for (const route of routes) {
    const debuggingPort = await availablePort();
    browser = await chromium.launch({
      headless: true,
      args: [`--remote-debugging-port=${debuggingPort}`],
    });
    const url = `http://${host}:${sitePort}${route}`;
    const result = await lighthouse(
      url,
      {
        port: debuggingPort,
        hostname: host,
        output: "json",
        logLevel: "error",
        onlyCategories: [...categories],
      },
      desktopConfig,
    ).finally(async () => {
      await browser?.close();
      browser = undefined;
    });
    if (!result) throw new Error(`Lighthouse did not return a report for ${route}`);
    const scores = Object.fromEntries(
      categories.map((category) => [category, result.lhr.categories[category]?.score ?? 0]),
    );
    reports.push({ route, scores });
    const reportName = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
    await writeFile(resolve(reportRoot, `${reportName}.json`), JSON.stringify(result.lhr, null, 2));
  }

  const failures = reports.flatMap(({ route, scores }) =>
    Object.entries(scores)
      .filter(([, score]) => score < threshold)
      .map(([category, score]) => `${route} ${category}: ${Math.round(score * 100)} < 95`),
  );
  await writeFile(
    resolve(reportRoot, "summary.json"),
    `${JSON.stringify({ generatedAt: new Date().toISOString(), reports }, null, 2)}\n`,
  );
  for (const report of reports) {
    process.stdout.write(
      `${report.route}: ${Object.entries(report.scores)
        .map(([category, score]) => `${category} ${Math.round(score * 100)}`)
        .join(", ")}\n`,
    );
  }
  if (failures.length) throw new Error(`Lighthouse thresholds failed:\n${failures.join("\n")}`);
} catch (error) {
  if (server.exitCode !== null && server.exitCode !== 0) {
    throw new Error(`Production server exited ${server.exitCode}: ${serverError}`, {
      cause: error,
    });
  }
  throw error;
} finally {
  await browser?.close();
  stopProcessTree(server.pid);
}
