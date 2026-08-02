import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import {
  buildDiscoveryDocument,
  DISCOVERY_SCHEMA_V2,
  WELL_KNOWN_DIRECTORIES,
} from "../../packages/catalog/src/discovery.js";
import { BRAND_ASSETS, generateCatalogue } from "../../packages/catalog/src/generate.js";

/**
 * Faithful re-implementation of `isValidSkillEntryV2` from the `skills` CLI
 * (npm: skills, dist/cli.mjs). An entry that fails any of these checks is
 * dropped; when every entry is dropped the CLI discards the index entirely and
 * reports "No well-known skills found", then fails on the HTML app shell with
 * "Downloaded URL is not a valid SKILL.md file or supported archive".
 */
function cliAcceptsEntryV2(entry: unknown): boolean {
  if (!entry || typeof entry !== "object") return false;
  const e = entry as Record<string, unknown>;
  const name = e.name;
  if (typeof name !== "string") return false;
  if (name.length < 1 || name.length > 64) return false;
  if (!/^[a-z0-9-]+$/.test(name)) return false;
  if (name.startsWith("-") || name.endsWith("-") || name.includes("--")) return false;
  if (typeof e.description !== "string" || !e.description || e.description.length > 1024) {
    return false;
  }
  if (e.type !== "skill-md" && e.type !== "archive") return false;
  if (typeof e.url !== "string" || !e.url) return false;
  if (typeof e.digest !== "string" || !/^sha256:[a-f0-9]{64}$/.test(e.digest)) return false;
  try {
    new URL(e.url, "https://example.com/.well-known/agent-skills/index.json");
  } catch {
    return false;
  }
  return true;
}

async function buildFixtureRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "bas-discovery-"));
  const skillRoot = join(root, "skills", "discovery-fixture");
  await mkdir(skillRoot, { recursive: true });
  await mkdir(join(root, "assets", "brand"), { recursive: true });
  await mkdir(join(root, "apps", "site"), { recursive: true });
  for (const asset of BRAND_ASSETS) {
    await writeFile(join(root, "assets", "brand", asset), "brand asset\n");
  }
  await writeFile(
    join(skillRoot, "SKILL.md"),
    "---\nname: discovery-fixture\ndescription: Exercise the published discovery contract.\n---\n\n# Discovery fixture\n",
  );
  await writeFile(
    join(skillRoot, "catalog.json"),
    `${JSON.stringify({
      title: "Discovery fixture",
      summary: "Exercise the published discovery contract.",
      version: "1.0.0",
      status: "stable",
      category: "quality",
      tags: ["discovery"],
      compatibility: ["Portable Agent Skills"],
      permissions: { filesystem: "read-only", externalWrites: "none" },
      networkAccess: { required: false, reason: "Uses local fixtures." },
      securityReview: { status: "reviewed", evidence: "Fixture review." },
      updatedAt: "2026-08-02",
      files: [{ path: "SKILL.md", purpose: "Portable instructions." }],
      installSource: "https://agent-skills.bespoketech.com.ng",
      featured: false,
      verification: { evidence: ["Fixture."], limitations: ["Fixture only."] },
    })}\n`,
  );
  return root;
}

test("every well-known directory the CLI probes serves an installable index", async () => {
  const root = await buildFixtureRoot();

  try {
    await generateCatalogue(root);

    for (const directory of WELL_KNOWN_DIRECTORIES) {
      const indexPath = join(
        root,
        "apps",
        "site",
        "public",
        ".well-known",
        directory,
        "index.json",
      );
      const index = JSON.parse(await readFile(indexPath, "utf8"));

      expect(index.$schema, `${directory} must select the v0.2.0 branch`).toBe(DISCOVERY_SCHEMA_V2);
      expect(Array.isArray(index.skills)).toBe(true);
      expect(index.skills.length).toBeGreaterThan(0);
      for (const entry of index.skills) {
        expect(cliAcceptsEntryV2(entry), `${directory}/${entry?.name} must satisfy the CLI`).toBe(
          true,
        );
      }

      // The CLI rewrites a bare `/.well-known/<dir>/<name>` source onto
      // `<name>/SKILL.md`, so the raw manifest must exist in both trees.
      await expect(
        readFile(
          join(
            root,
            "apps",
            "site",
            "public",
            ".well-known",
            directory,
            "discovery-fixture",
            "SKILL.md",
          ),
          "utf8",
        ),
      ).resolves.toContain("name: discovery-fixture");
    }
  } finally {
    await rm(root, { force: true, recursive: true });
  }
});

test("published digests match the archive bytes the origin actually serves", async () => {
  const root = await buildFixtureRoot();

  try {
    await generateCatalogue(root);
    const publicRoot = join(root, "apps", "site", "public");
    const index = JSON.parse(
      await readFile(join(publicRoot, ".well-known", "agent-skills", "index.json"), "utf8"),
    );

    for (const entry of index.skills) {
      const artifact = await readFile(join(publicRoot, entry.url.replace(/^\//, "")));
      // The CLI recomputes this digest and silently discards the skill on a
      // mismatch, so a stale digest is indistinguishable from an outage.
      expect(`sha256:${createHash("sha256").update(artifact).digest("hex")}`).toBe(entry.digest);
    }
  } finally {
    await rm(root, { force: true, recursive: true });
  }
});

test("generation refuses entries the CLI would reject", () => {
  expect(() =>
    buildDiscoveryDocument("2026-08-02T00:00:00.000Z", [
      {
        name: "Invalid_Name",
        description: "Rejected by the CLI skill-name rule.",
        type: "archive",
        url: "/downloads/invalid/1.0.0/invalid-1.0.0.zip",
        digest: `sha256:${"a".repeat(64)}`,
        version: "1.0.0",
      },
    ]),
  ).toThrow(/name/);

  expect(() =>
    buildDiscoveryDocument("2026-08-02T00:00:00.000Z", [
      {
        name: "valid-name",
        description: "Digest is not a sha256 hex digest.",
        type: "archive",
        url: "/downloads/valid-name/1.0.0/valid-name-1.0.0.zip",
        digest: "sha256:not-a-digest",
        version: "1.0.0",
      },
    ]),
  ).toThrow(/digest/);
});
