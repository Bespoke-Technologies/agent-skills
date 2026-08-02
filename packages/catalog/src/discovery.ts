import { createHash } from "node:crypto";

/**
 * Discovery contract implemented by the `skills` CLI (npm: skills).
 *
 * The CLI probes `/.well-known/agent-skills/index.json` first and
 * `/.well-known/skills/index.json` second, then accepts exactly two shapes:
 *
 * - v0.2.0, selected by this `$schema` value, whose entries carry a verified
 *   `sha256:` digest of the artefact bytes.
 * - v0.1.0 legacy, selected by the *absence* of `$schema`, whose entries must
 *   carry `description` and a `files` array containing `SKILL.md`.
 *
 * Any other `$schema`, or a legacy entry missing `description`/`files`, makes
 * the CLI discard the whole index and fall back to downloading the source URL
 * directly — which serves HTML and fails as "not a valid SKILL.md file or
 * supported archive". Publish v0.2.0 so artefacts stay integrity-checked.
 */
export const DISCOVERY_SCHEMA_V2 = "https://schemas.agentskills.io/discovery/0.2.0/schema.json";

/** Probed by the CLI in this order; both are published so either resolves. */
export const WELL_KNOWN_DIRECTORIES = ["agent-skills", "skills"] as const;

export const DISCOVERY_INDEX_FILE = "index.json";

const MAX_SKILL_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;
const PUBLISHABLE_SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DIGEST_PATTERN = /^sha256:[a-f0-9]{64}$/;

/**
 * Mirrors the CLI's `isValidSkillName`: lowercase alphanumerics and single
 * separating hyphens only. A slug the CLI rejects is silently unresolvable, so
 * generation fails loudly instead of publishing an entry nobody can install.
 */
export function isPublishableSkillName(name: string): boolean {
  if (name.length < 1 || name.length > MAX_SKILL_NAME_LENGTH) return false;
  return PUBLISHABLE_SKILL_NAME.test(name);
}

export function isPublishableDescription(description: string): boolean {
  return description.length > 0 && description.length <= MAX_DESCRIPTION_LENGTH;
}

export function isDiscoveryDigest(digest: string): boolean {
  return DIGEST_PATTERN.test(digest);
}

/** The digest the CLI recomputes over the downloaded artefact before install. */
export function computeDiscoveryDigest(bytes: Uint8Array): string {
  return `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
}

export type DiscoveryArtifactType = "skill-md" | "archive";

export type DiscoveryEntry = {
  name: string;
  description: string;
  type: DiscoveryArtifactType;
  url: string;
  digest: string;
  version: string;
};

export type DiscoveryDocument = {
  $schema: typeof DISCOVERY_SCHEMA_V2;
  generatedAt: string;
  skills: DiscoveryEntry[];
};

export class DiscoveryValidationError extends Error {
  readonly skill: string;
  readonly field: string;

  constructor(skill: string, field: string, message: string) {
    super(`${skill}: ${field}: ${message}`);
    this.name = "DiscoveryValidationError";
    this.skill = skill;
    this.field = field;
  }
}

/**
 * Builds the published index, rejecting anything the CLI would refuse to
 * resolve. Entry `url`s stay origin-absolute so a single document is valid at
 * every well-known directory it is mirrored into.
 */
export function buildDiscoveryDocument(
  generatedAt: string,
  entries: DiscoveryEntry[],
): DiscoveryDocument {
  for (const entry of entries) {
    if (!isPublishableSkillName(entry.name)) {
      throw new DiscoveryValidationError(
        entry.name,
        "name",
        "must be lowercase alphanumerics separated by single hyphens",
      );
    }
    if (!isPublishableDescription(entry.description)) {
      throw new DiscoveryValidationError(
        entry.name,
        "description",
        `must be between 1 and ${MAX_DESCRIPTION_LENGTH} characters`,
      );
    }
    if (!isDiscoveryDigest(entry.digest)) {
      throw new DiscoveryValidationError(
        entry.name,
        "digest",
        "must be a lowercase sha256:<hex> digest of the published artefact",
      );
    }
    if (!entry.url.startsWith("/")) {
      throw new DiscoveryValidationError(
        entry.name,
        "url",
        "must be an origin-absolute path so mirrored indexes resolve identically",
      );
    }
  }

  return { $schema: DISCOVERY_SCHEMA_V2, generatedAt, skills: entries };
}
