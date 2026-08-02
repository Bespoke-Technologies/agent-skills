import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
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

test("equivalent CRLF package files preserve an existing immutable archive", async () => {
  const root = await mkdtemp(join(tmpdir(), "bas-generation-eol-"));
  const skillRoot = join(root, "skills", "line-ending-skill");

  try {
    await mkdir(skillRoot, { recursive: true });
    await mkdir(join(root, "assets", "brand"), { recursive: true });
    await mkdir(join(root, "apps", "site"), { recursive: true });
    for (const asset of [
      "BAS_LOGO_USAGE.md",
      "bas-mark-dark.svg",
      "bas-mark-light.svg",
      "bas-wordmark-dark.svg",
      "bas-wordmark-light.svg",
    ]) {
      await writeFile(join(root, "assets", "brand", asset), "brand asset\n");
    }
    await writeFile(
      join(skillRoot, "SKILL.md"),
      "---\nname: line-ending-skill\ndescription: Exercise portable archive line ending handling.\n---\n\n# Line ending skill\n",
    );
    await writeFile(
      join(skillRoot, "catalog.json"),
      `${JSON.stringify({
        title: "Line ending skill",
        summary: "Exercise portable archive line ending handling.",
        version: "1.0.0",
        status: "stable",
        category: "quality",
        tags: ["archive"],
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

    await generateCatalogue(root);
    const archive = join(
      root,
      "apps",
      "site",
      "public",
      "downloads",
      "line-ending-skill",
      "1.0.0",
      "line-ending-skill-1.0.0.zip",
    );
    const originalArchive = await readFile(archive);

    for (const file of ["SKILL.md", "catalog.json"]) {
      const content = await readFile(join(skillRoot, file), "utf8");
      await writeFile(join(skillRoot, file), content.replaceAll("\n", "\r\n"));
    }

    await expect(generateCatalogue(root)).resolves.toBeDefined();
    await expect(readFile(archive)).resolves.toEqual(originalArchive);
  } finally {
    await rm(root, { force: true, recursive: true });
  }
});
