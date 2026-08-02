import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, realpath, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSkillCommand } from "../packages/catalog/src/commands.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const expectedSkills = [
  "bespoke-evidence-gate",
  "bespoke-motion-render-qa",
  "bespoke-motion-template-authoring",
  "bespoke-product-design",
  "bespoke-prompt-architect",
  "bespoke-quality-workflow",
  "bespoke-repository-intake",
  "bespoke-secure-change",
] as const;

function run(command: string, cwd: string): string {
  return execFileSync(
    process.platform === "win32" ? (process.env.ComSpec ?? "cmd.exe") : "sh",
    process.platform === "win32" ? ["/d", "/s", "/c", command] : ["-lc", command],
    { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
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
    agent: "*",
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
