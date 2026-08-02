import { access, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { CatalogValidationError } from "./types.js";

export async function requireDeclaredFile(
  catalogFile: string,
  skillRoot: string,
  declaredPath: string,
  field: string,
): Promise<string> {
  const normalized = declaredPath.replaceAll("\\", "/");
  if (
    normalized.startsWith("/") ||
    normalized.split("/").some((segment) => segment === ".." || segment.length === 0)
  ) {
    throw new CatalogValidationError(catalogFile, field, "must remain inside its skill directory");
  }

  const root = resolve(skillRoot);
  const candidate = resolve(root, normalized);
  if (!candidate.startsWith(`${root}${sep}`)) {
    throw new CatalogValidationError(catalogFile, field, "must remain inside its skill directory");
  }

  try {
    await access(candidate);
  } catch {
    throw new CatalogValidationError(catalogFile, field, "declared file does not exist");
  }

  if (!(await stat(candidate)).isFile()) {
    throw new CatalogValidationError(catalogFile, field, "declared path must be a file");
  }

  return candidate;
}
