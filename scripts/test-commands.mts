import { execFile, execFileSync } from "node:child_process";
import { createReadStream } from "node:fs";
import { access, mkdtemp, readdir, readFile, realpath, rm, stat, symlink } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { BAS_SOURCE_URL, buildSkillCommand } from "../packages/catalog/src/commands.js";
import { loadCatalog } from "../packages/catalog/src/load.js";

const execFileAsync = promisify(execFile);

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
/**
 * Derived from the validated catalogue, never hand-listed: a fixed list silently
 * stops covering any newly published skill, which is the same blind spot that
 * let a malformed discovery index ship with every gate green.
 */
const expectedSkills = (await loadCatalog(join(root, "skills"))).skills
  .map((skill) => skill.slug)
  .sort();

function shellArgs(command: string): [string, string[]] {
  return process.platform === "win32"
    ? [process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", command]]
    : ["sh", ["-lc", command]];
}

function run(command: string, cwd: string): string {
  const [file, args] = shellArgs(command);
  return execFileSync(file, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

/**
 * Async variant for commands that must talk to a server running in this
 * process: execFileSync blocks the event loop, so an in-process origin could
 * never answer the CLI's discovery requests.
 *
 * Returns stdout even when the process exits non-zero. Against an HTTP source
 * on Windows the CLI finishes its work and then terminates abnormally
 * (0xC0000409), so the emitted output — asserted by every caller — is the
 * trustworthy signal here, not the exit status.
 */
async function runAsync(command: string, cwd: string): Promise<string> {
  const [file, args] = shellArgs(command);
  const options = { cwd, encoding: "utf8" as const, maxBuffer: 32 * 1024 * 1024 };
  return execFileAsync(file, args, options).then(
    ({ stdout }) => stdout,
    (error: { stdout?: string }) => error.stdout ?? "",
  );
}

const help = run("npx --yes skills --help", root);
for (const flag of [
  "add <package>",
  "use <package>@<skill>",
  "--global",
  "--agent",
  "--skill",
  "--list",
  "--full-depth",
]) {
  if (!help.includes(flag)) {
    throw new Error(`Current Skills CLI does not expose required launch contract: ${flag}`);
  }
}

for (const command of [
  buildSkillCommand({ action: "discover" }),
  buildSkillCommand({
    action: "install",
    skill: "bespoke-quality-workflow",
    scope: "project",
  }),
  buildSkillCommand({
    action: "install",
    skill: "bespoke-quality-workflow",
    scope: "global",
    agent: "codex",
  }),
  buildSkillCommand({ action: "use", skill: "bespoke-quality-workflow" }),
]) {
  for (const token of ["npx skills", "https://agent-skills.bespoketech.com.ng"]) {
    if (!command.includes(token))
      throw new Error(`Generated command is missing '${token}': ${command}`);
  }
}

const fixture = await mkdtemp(join(tmpdir(), "bas-command-contract-"));
const source = join(fixture, "source");
await symlink(root, source, process.platform === "win32" ? "junction" : "dir");

try {
  const listed = run("npx --yes skills add ./source --list --full-depth", fixture);
  for (const skill of expectedSkills) {
    if (!listed.includes(skill)) throw new Error(`Local discovery omitted ${skill}`);
  }

  run(
    "npx --yes skills add ./source --skill bespoke-quality-workflow --agent codex --yes --copy --full-depth",
    fixture,
  );
  const installed = await readFile(
    join(fixture, ".agents", "skills", "bespoke-quality-workflow", "SKILL.md"),
    "utf8",
  );
  const canonical = await readFile(
    join(root, "skills", "bespoke-quality-workflow", "SKILL.md"),
    "utf8",
  );
  if (installed !== canonical)
    throw new Error("The copied Codex installation differs from the canonical skill");

  const temporaryUse = run(
    "npx --yes skills use ./source --skill bespoke-quality-workflow --full-depth",
    fixture,
  );
  if (!temporaryUse.includes("# Bespoke Quality Workflow")) {
    throw new Error("Temporary use did not emit the selected portable skill instructions");
  }

  process.stdout.write(
    `Skills CLI contract passed: ${expectedSkills.length} discovered, 1 copied Codex install verified, 1 temporary use verified.\n`,
  );
} finally {
  const resolvedFixture = await realpath(fixture);
  const resolvedTemp = await realpath(tmpdir());
  if (
    !resolvedFixture.startsWith(`${resolvedTemp}\\`) &&
    !resolvedFixture.startsWith(`${resolvedTemp}/`)
  ) {
    throw new Error(`Refusing to clean an unexpected command fixture: ${resolvedFixture}`);
  }
  await rm(fixture, { recursive: true, force: true });
}

/*
 * Local-directory discovery above cannot catch a malformed published index:
 * it never performs an HTTP request. Serve the generated `public/` tree the
 * way the origin does and drive the real CLI against it, so a discovery
 * document the CLI would reject fails the gate instead of the deployment.
 */
const publicRoot = join(root, "apps", "site", "public");
if (
  !(await access(join(publicRoot, ".well-known", "agent-skills", "index.json")).then(
    () => true,
    () => false,
  ))
) {
  throw new Error(
    "No published discovery index found. Run `pnpm catalog:generate` before `pnpm test:commands`.",
  );
}

const contentTypes: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".zip": "application/zip",
  ".txt": "text/plain; charset=utf-8",
};

const origin = createServer((request, response) => {
  const requestPath = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  const filePath = join(publicRoot, normalize(requestPath).replace(/^(\.\.[/\\])+/, ""));
  void stat(filePath).then(
    (info) => {
      if (info.isDirectory()) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, {
        "content-type": contentTypes[extname(filePath).toLowerCase()] ?? "application/octet-stream",
      });
      createReadStream(filePath).pipe(response);
    },
    () => {
      // Matches production: unknown paths return the HTML app shell, which is
      // what the CLI falls back to downloading when discovery fails.
      response
        .writeHead(requestPath === "/" ? 200 : 404, { "content-type": "text/html; charset=utf-8" })
        .end("<!doctype html><html><body>Bespoke Agent Skills</body></html>");
    },
  );
});

await new Promise<void>((ready) => origin.listen(0, "127.0.0.1", ready));
const originUrl = `http://127.0.0.1:${(origin.address() as AddressInfo).port}`;
const httpFixture = await mkdtemp(join(tmpdir(), "bas-origin-contract-"));

try {
  const discovered = await runAsync(`npx --yes skills add ${originUrl} --list`, httpFixture);
  for (const skill of expectedSkills) {
    if (!discovered.includes(skill)) {
      throw new Error(`Published discovery index did not resolve ${skill} over HTTP`);
    }
  }

  // Proves the published digests match the served archive bytes: the CLI
  // silently drops any entry whose recomputed sha256 disagrees.
  await runAsync(
    `npx --yes skills add ${originUrl} --skill bespoke-quality-workflow --agent codex --yes --copy`,
    httpFixture,
  );
  const fromOrigin = await readFile(
    join(httpFixture, ".agents", "skills", "bespoke-quality-workflow", "SKILL.md"),
    "utf8",
  );
  const canonicalSkill = await readFile(
    join(root, "skills", "bespoke-quality-workflow", "SKILL.md"),
    "utf8",
  );
  if (fromOrigin !== canonicalSkill) {
    throw new Error("The archive installed over HTTP differs from the canonical skill");
  }

  /*
   * The published install command must not scatter the project. Installing
   * from a well-known endpoint skips the guard that a git or local source
   * applies, so every agent named on the command line gets a real directory
   * whether or not the user runs that agent — `--agent '*'` alone produced 54
   * top-level directories here. Run the command the site actually publishes,
   * against the real published index, and hold it to the directories it is
   * supposed to create.
   */
  const scatterFixture = await mkdtemp(join(tmpdir(), "bas-install-footprint-"));
  try {
    const published = buildSkillCommand({
      action: "install",
      skill: "bespoke-evidence-gate",
      scope: "project",
    })
      .replace(BAS_SOURCE_URL, originUrl)
      .replace(/^npx /, "npx --yes ");
    await runAsync(published, scatterFixture);
    const created = (await readdir(scatterFixture)).filter((entry) => entry.startsWith(".")).sort();
    const allowed = [".agents", ".claude"];
    if (created.join(" ") !== allowed.join(" ")) {
      throw new Error(
        `The published install command created ${created.length} directories (${created.join(", ")}); expected exactly ${allowed.join(", ")}`,
      );
    }
    await access(join(scatterFixture, ".agents", "skills", "bespoke-evidence-gate", "SKILL.md"));

    process.stdout.write(
      `Install footprint contract passed: the published command created ${created.join(" and ")} and nothing else.\n`,
    );
  } finally {
    const resolvedScatterFixture = await realpath(scatterFixture);
    const resolvedTemp = await realpath(tmpdir());
    if (
      !resolvedScatterFixture.startsWith(`${resolvedTemp}\\`) &&
      !resolvedScatterFixture.startsWith(`${resolvedTemp}/`)
    ) {
      throw new Error(
        `Refusing to clean an unexpected footprint fixture: ${resolvedScatterFixture}`,
      );
    }
    await rm(scatterFixture, { recursive: true, force: true });
  }

  process.stdout.write(
    `Published origin contract passed: ${expectedSkills.length} discovered over HTTP, 1 digest-verified archive install.\n`,
  );
} finally {
  await new Promise<void>((closed) => origin.close(() => closed()));
  const resolvedHttpFixture = await realpath(httpFixture);
  const resolvedTemp = await realpath(tmpdir());
  if (
    !resolvedHttpFixture.startsWith(`${resolvedTemp}\\`) &&
    !resolvedHttpFixture.startsWith(`${resolvedTemp}/`)
  ) {
    throw new Error(`Refusing to clean an unexpected origin fixture: ${resolvedHttpFixture}`);
  }
  await rm(httpFixture, { recursive: true, force: true });
}
