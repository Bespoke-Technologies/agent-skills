import type { MetadataRoute } from "next";
import { catalogue } from "@bas/catalog/generated/catalog";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const releaseDate = new Date("2026-08-02T00:00:00Z");

  return [
    { url: siteUrl(), lastModified: releaseDate, changeFrequency: "monthly", priority: 1 },
    {
      url: siteUrl("/skills"),
      lastModified: releaseDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...["/workflow", "/standards", "/docs", "/contribute", "/about"].map((path) => ({
      url: siteUrl(path),
      lastModified: releaseDate,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...catalogue.skills.map((skill) => ({
      url: siteUrl(`/skills/${skill.slug}`),
      lastModified: new Date(`${skill.updatedAt}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
