import { z } from "zod";
import { CATALOG_CATEGORIES, CATALOG_STATUSES } from "./types.js";

const semver =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

export const catalogMetadataSchema = z
  .object({
    title: z.string().trim().min(1).max(80),
    summary: z.string().trim().min(1).max(220),
    version: z.string().regex(semver, "must be a semantic version"),
    status: z.enum(CATALOG_STATUSES),
    category: z.enum(CATALOG_CATEGORIES),
    tags: z.array(z.string().trim().min(1).max(32)).min(1).max(8),
    compatibility: z.array(z.string().trim().min(1).max(64)).min(1),
    permissions: z.object({
      filesystem: z.enum(["none", "read-only", "read-write"]),
      externalWrites: z.enum(["none", "conditional", "allowed"]),
    }),
    networkAccess: z.object({
      required: z.boolean(),
      reason: z.string().trim().min(1).max(240),
    }),
    securityReview: z.object({
      status: z.enum(["reviewed", "pending", "not-required"]),
      evidence: z.string().trim().min(1).max(240),
    }),
    updatedAt: z.string().date(),
    files: z
      .array(
        z.object({
          path: z.string().trim().min(1).max(240),
          purpose: z.string().trim().min(1).max(160),
        }),
      )
      .min(1),
    installSource: z.string().url(),
    featured: z.boolean(),
    verification: z.object({
      evidence: z.array(z.string().trim().min(1).max(240)).min(1),
      limitations: z.array(z.string().trim().min(1).max(240)).min(1),
    }),
  })
  .strict();

export type CatalogMetadata = z.infer<typeof catalogMetadataSchema>;
