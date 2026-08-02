import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { loadCatalog } from "../../packages/catalog/src/load.js";

const validCatalog = {
  title: "Repository Intake",
  summary: "Establish repository truth before editing.",
  version: "1.0.0",
  status: "stable",
  category: "workflow",
  tags: ["repository", "intake"],
  compatibility: ["Codex"],
  permissions: {
    filesystem: "read-only",
    externalWrites: "none",
  },
  networkAccess: {
    required: false,
    reason: "Works from local repository evidence.",
  },
  securityReview: {
    status: "reviewed",
    evidence: "Representative exercise recorded.",
  },
  updatedAt: "2026-08-02",
  files: [{ path: "SKILL.md", purpose: "Portable instructions." }],
  installSource: "https://agent-skills.bespoketech.com.ng",
  featured: true,
  verification: {
    evidence: ["Structural validation"],
    limitations: ["Live provider execution is not claimed."],
  },
};

async function createSkill(
  root: string,
  directory: string,
  options: {
    frontmatterName?: string;
    catalog?: Record<string, unknown>;
    includeDeclaredFile?: boolean;
  } = {},
): Promise<void> {
  const skillRoot = join(root, directory);
  await mkdir(skillRoot, { recursive: true });
  await writeFile(
    join(skillRoot, "SKILL.md"),
    `---\nname: ${options.frontmatterName ?? directory}\ndescription: Establish repository truth before editing.\n---\n\n# ${directory}\n`,
  );
  await writeFile(
    join(skillRoot, "catalog.json"),
    JSON.stringify(options.catalog ?? validCatalog, null, 2),
  );
  if (options.includeDeclaredFile ?? true) {
    await writeFile(join(skillRoot, "README.md"), "Fixture only.\n");
  }
}

async function catalogRoot(): Promise<string> {
  return mkdtemp(join(tmpdir(), "bas-catalog-"));
}

describe("loadCatalog", () => {
  test("loads a valid portable skill with public metadata", async () => {
    const root = await catalogRoot();
    await createSkill(root, "repository-intake");

    const catalog = await loadCatalog(root);

    expect(catalog.skills).toHaveLength(1);
    expect(catalog.skills[0]).toMatchObject({
      slug: "repository-intake",
      title: "Repository Intake",
      version: "1.0.0",
    });
  });

  test("reports the exact metadata field for an unknown status", async () => {
    const root = await catalogRoot();
    await createSkill(root, "repository-intake", {
      catalog: { ...validCatalog, status: "released" },
    });

    await expect(loadCatalog(root)).rejects.toMatchObject({
      file: expect.stringMatching(/catalog\.json$/),
      field: "status",
    });
  });

  test("rejects a malformed semantic version", async () => {
    const root = await catalogRoot();
    await createSkill(root, "repository-intake", {
      catalog: { ...validCatalog, version: "version-one" },
    });

    await expect(loadCatalog(root)).rejects.toMatchObject({ field: "version" });
  });

  test("rejects a skill whose directory and portable metadata disagree", async () => {
    const root = await catalogRoot();
    await createSkill(root, "repository-intake", { frontmatterName: "different-name" });

    await expect(loadCatalog(root)).rejects.toMatchObject({ field: "name" });
  });

  test("rejects a declared file that escapes its package", async () => {
    const root = await catalogRoot();
    await createSkill(root, "repository-intake", {
      catalog: {
        ...validCatalog,
        files: [{ path: "../secret.txt", purpose: "Invalid path." }],
      },
    });

    await expect(loadCatalog(root)).rejects.toMatchObject({ field: "files[0].path" });
  });

  test("rejects a declared file that does not exist", async () => {
    const root = await catalogRoot();
    await createSkill(root, "repository-intake", {
      catalog: {
        ...validCatalog,
        files: [{ path: "references/missing.md", purpose: "Missing file." }],
      },
    });

    await expect(loadCatalog(root)).rejects.toMatchObject({ field: "files[0].path" });
  });

  test("rejects duplicate portable skill names", async () => {
    const root = await catalogRoot();
    await createSkill(root, "repository-intake");
    await createSkill(root, "another-intake", { frontmatterName: "repository-intake" });

    await expect(loadCatalog(root)).rejects.toMatchObject({ field: "name" });
  });
});
