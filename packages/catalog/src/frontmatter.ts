import { CatalogValidationError } from "./types.js";

export type PortableFrontmatter = {
  name: string;
  description: string;
};

function unquote(value: string): string {
  const trimmed = value.trim();
  const quote = trimmed.at(0);
  if ((quote === '"' || quote === "'") && trimmed.at(-1) === quote) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function parsePortableFrontmatter(file: string, markdown: string): PortableFrontmatter {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match?.[1]) {
    throw new CatalogValidationError(
      file,
      "frontmatter",
      "SKILL.md must begin with YAML frontmatter",
    );
  }

  const fields = new Map<string, string>();
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z][A-Za-z0-9_-]*):\s*(.+)$/);
    if (field?.[1] && field[2]) {
      fields.set(field[1], unquote(field[2]));
    }
  }

  const name = fields.get("name")?.trim();
  if (!name) {
    throw new CatalogValidationError(file, "name", "frontmatter requires a name");
  }
  const description = fields.get("description")?.trim();
  if (!description) {
    throw new CatalogValidationError(file, "description", "frontmatter requires a description");
  }

  return { name, description };
}
