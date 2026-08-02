import type { MetadataRoute } from "next";
import { catalogue } from "@bas/catalog/generated/catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://agent-skills.bespoketech.com.ng";
  return [
    "",
    "/skills",
    "/workflow",
    "/standards",
    "/docs",
    "/about",
    ...catalogue.skills.map((x) => `/skills/${x.slug}`),
  ].map((url) => ({ url: `${base}${url}`, lastModified: new Date("2026-08-02") }));
}
