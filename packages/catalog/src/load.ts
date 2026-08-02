import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { ZodError } from "zod";
import { parsePortableFrontmatter } from "./frontmatter.js";
import { requireDeclaredFile } from "./paths.js";
import { catalogMetadataSchema } from "./schema.js";
import { CatalogValidationError, type CatalogSkill, type Catalogue } from "./types.js";

function formatZodPath(path: PropertyKey[]): string {
  return path.reduce<string>((field, part) => {
    if (typeof part === "number") return `${field}[${part}]`;
    return field ? `${field}.${String(part)}` : String(part);
  }, "");
}

function toValidationError(file: string, error: ZodError): CatalogValidationError {
  const issue = error.issues[0];
  if (!issue) return new CatalogValidationError(file, "catalog", "metadata is invalid");
  return new CatalogValidationError(file, formatZodPath(issue.path), issue.message);
}

async function loadSkill(skillsRoot: string, slug: string): Promise<CatalogSkill> {
  const skillRoot = join(skillsRoot, slug);
  const catalogPath = join(skillRoot, "catalog.json");
  const skillPath = join(skillRoot, "SKILL.md");
  const [catalogText, skillMarkdown] = await Promise.all([
    readFile(catalogPath, "utf8").catch(() => {
      throw new CatalogValidationError(catalogPath, "catalog", "catalog.json is required");
    }),
    readFile(skillPath, "utf8").catch(() => {
      throw new CatalogValidationError(skillPath, "SKILL.md", "portable instructions are required");
    }),
  ]);

  let rawMetadata: unknown;
  try {
    rawMetadata = JSON.parse(catalogText);
  } catch {
    throw new CatalogValidationError(
      catalogPath,
      "catalog",
      "catalog.json must contain valid JSON",
    );
  }

  const parsed = catalogMetadataSchema.safeParse(rawMetadata);
  if (!parsed.success) throw toValidationError(catalogPath, parsed.error);

  const frontmatter = parsePortableFrontmatter(skillPath, skillMarkdown);
  if (frontmatter.name !== slug) {
    throw new CatalogValidationError(
      skillPath,
      "name",
      `must match the containing directory '${slug}'`,
    );
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length >= 64) {
    throw new CatalogValidationError(
      skillPath,
      "name",
      "must be lowercase hyphen-case under 64 characters",
    );
  }

  await Promise.all(
    parsed.data.files.map((file, index) =>
      requireDeclaredFile(catalogPath, skillRoot, file.path, `files[${index}].path`),
    ),
  );

  return {
    slug,
    description: frontmatter.description,
    source: { skillPath, skillMarkdown },
    ...parsed.data,
  };
}

export async function loadCatalog(root: string): Promise<Catalogue> {
  const skillsRoot = resolve(root);
  const entries = await readdir(skillsRoot, { withFileTypes: true }).catch(() => {
    throw new CatalogValidationError(skillsRoot, "skills", "skills directory is not readable");
  });
  const names = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));
  const skills = await Promise.all(names.map((slug) => loadSkill(skillsRoot, slug)));

  const titles = new Set<string>();
  for (const skill of skills) {
    const titleKey = skill.title.toLocaleLowerCase();
    if (titles.has(titleKey)) {
      throw new CatalogValidationError(
        join(skillsRoot, skill.slug, "catalog.json"),
        "title",
        "must be unique",
      );
    }
    titles.add(titleKey);
  }

  return {
    generatedAt: new Date().toISOString(),
    skills: skills.sort(
      (left, right) =>
        Number(right.featured) - Number(left.featured) || left.title.localeCompare(right.title),
    ),
  };
}
