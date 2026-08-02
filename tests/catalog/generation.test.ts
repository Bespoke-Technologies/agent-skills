import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { generateCatalogue } from "../../packages/catalog/src/generate.js";

test("a distribution failure leaves the previously published catalogue untouched", async () => {
  const root = await mkdtemp(join(tmpdir(), "bas-generation-atomic-"));
  const skillRoot = join(root, "skills", "atomic-skill");
  await mkdir(skillRoot, { recursive: true });
  await mkdir(join(root, "packages", "catalog", "generated"), { recursive: true });
  await mkdir(join(root, "apps", "site", "public"), { recursive: true });
  await writeFile(
    join(root, "packages", "catalog", "generated", "catalog.ts"),
    "original catalog\n",
  );
  await writeFile(join(root, "apps", "site", "public", "sentinel.txt"), "original public\n");
  await writeFile(
    join(skillRoot, "SKILL.md"),
    "---\nname: atomic-skill\ndescription: Exercise atomic generation failure handling.\n---\n\n# Atomic skill\n",
  );
  await writeFile(
    join(skillRoot, "catalog.json"),
    JSON.stringify({
      title: "Atomic skill",
      summary: "Exercise atomic generation failure handling.",
      version: "1.0.0",
      status: "stable",
      category: "quality",
      tags: ["atomic"],
      compatibility: ["Portable Agent Skills"],
      permissions: { filesystem: "read-only", externalWrites: "none" },
      networkAccess: { required: false, reason: "Uses local fixtures." },
      securityReview: { status: "reviewed", evidence: "Fixture review." },
      updatedAt: "2026-08-02",
      files: [{ path: "SKILL.md", purpose: "Portable instructions." }],
      installSource: "https://agent-skills.bespoketech.com.ng",
      featured: false,
      verification: { evidence: ["Fixture."], limitations: ["Fixture only."] },
    }),
  );

  await expect(generateCatalogue(root)).rejects.toThrow();
  await expect(
    readFile(join(root, "packages", "catalog", "generated", "catalog.ts"), "utf8"),
  ).resolves.toBe("original catalog\n");
  await expect(
    readFile(join(root, "apps", "site", "public", "sentinel.txt"), "utf8"),
  ).resolves.toBe("original public\n");
});
