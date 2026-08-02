export const CATALOG_STATUSES = ["stable", "beta", "experimental"] as const;
export const CATALOG_CATEGORIES = [
  "workflow",
  "engineering",
  "quality",
  "design",
  "security",
  "motion",
  "prompting",
] as const;

export type CatalogStatus = (typeof CATALOG_STATUSES)[number];
export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number];

export type CatalogFile = {
  path: string;
  purpose: string;
};

export type CatalogSkill = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  version: string;
  status: CatalogStatus;
  category: CatalogCategory;
  tags: string[];
  compatibility: string[];
  permissions: {
    filesystem: "none" | "read-only" | "read-write";
    externalWrites: "none" | "conditional" | "allowed";
  };
  networkAccess: {
    required: boolean;
    reason: string;
  };
  securityReview: {
    status: "reviewed" | "pending" | "not-required";
    evidence: string;
  };
  updatedAt: string;
  files: CatalogFile[];
  installSource: string;
  featured: boolean;
  verification: {
    evidence: string[];
    limitations: string[];
  };
  source: {
    skillPath: string;
    skillMarkdown: string;
  };
};

export type Catalogue = {
  generatedAt: string;
  skills: CatalogSkill[];
};

export class CatalogValidationError extends Error {
  readonly file: string;
  readonly field: string;

  constructor(file: string, field: string, message: string) {
    super(`${file}: ${field}: ${message}`);
    this.name = "CatalogValidationError";
    this.file = file;
    this.field = field;
  }
}
