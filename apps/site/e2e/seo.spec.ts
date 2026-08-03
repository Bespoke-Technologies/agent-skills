import { catalogue } from "@bas/catalog/generated/catalog";
import { expect, test } from "@playwright/test";

const siteUrl = "https://agent-skills.bespoketech.com.ng";

const publicPages = [
  {
    path: "/",
    title: "Bespoke Agent Skills | Evidence-Backed Agent Workflows",
    description:
      "Provider-neutral Agent Skills packages for planning, designing, building, reviewing, and verifying production software.",
  },
  {
    path: "/skills",
    title: "Agent Skills catalogue | Bespoke Agent Skills",
    description:
      "Search validated, portable Agent Skills packages by workflow, maturity, and compatibility.",
  },
  {
    path: "/workflow",
    title: "AI agent delivery workflow | Bespoke Agent Skills",
    description:
      "See how repository intake, planning, design, secure implementation, verification, and handoff form one accountable AI-agent delivery workflow.",
  },
  {
    path: "/standards",
    title: "Agent Skills quality standard | Bespoke Agent Skills",
    description:
      "Understand the BAS standard for portable Agent Skills packages, visible permissions, evidence, accessibility, and secure publishing boundaries.",
  },
  {
    path: "/docs",
    title: "Install & use Agent Skills | Bespoke Agent Skills",
    description:
      "Install, inspect, update, and contribute provider-neutral Agent Skills packages with the open Skills CLI.",
  },
  {
    path: "/contribute",
    title: "Contribute a skill | Bespoke Agent Skills",
    description:
      "Publishing rules, package layout, and the review gates every contributed Agent Skills package must pass before it reaches the catalogue.",
  },
  {
    path: "/about",
    title: "About the catalogue | Bespoke Agent Skills",
    description:
      "Bespoke Agent Skills is an open, provider-neutral catalogue of dependable AI-agent workflows maintained by Bespoke Technologies.",
  },
] as const;

test("every public page has an intent-specific canonical and share contract", async ({ page }) => {
  for (const item of publicPages) {
    const canonical = item.path === "/" ? siteUrl : `${siteUrl}${item.path}`;
    await page.goto(item.path);

    await expect(page).toHaveTitle(item.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      item.description,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", item.title);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      "content",
      item.description,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveCount(1);
  }
});

test("filter URLs remain shareable without becoming competing index pages", async ({ page }) => {
  await page.goto("/skills?q=motion&category=motion&status=beta");

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${siteUrl}/skills`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex, follow/);
});

test("the skills explorer and skill detail pages expose catalogue-backed structured data", async ({
  page,
}) => {
  await page.goto("/skills");
  const catalogueSchemas = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const collection = catalogueSchemas
    .map((value) => JSON.parse(value))
    .find((value) => value["@type"] === "CollectionPage");
  expect(collection.mainEntity["@type"]).toBe("ItemList");
  expect(collection.mainEntity.numberOfItems).toBe(catalogue.skills.length);
  expect(collection.mainEntity.itemListElement[0].item.url).toMatch(
    /^https:\/\/agent-skills\.bespoketech\.com\.ng\/skills\//,
  );

  await page.goto("/skills/bespoke-quality-workflow");
  const skillSchemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  const skill = skillSchemas
    .map((value) => JSON.parse(value))
    .find((value) => value["@type"] === "CreativeWork");
  const breadcrumb = skillSchemas
    .map((value) => JSON.parse(value))
    .find((value) => value["@type"] === "BreadcrumbList");
  expect(skill).toMatchObject({
    name: "Bespoke quality workflow",
    version: "0.1.1",
    url: `${siteUrl}/skills/bespoke-quality-workflow`,
  });
  expect(breadcrumb.itemListElement).toHaveLength(3);
});

test("metadata routes and distribution crawl boundaries are complete", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toMatch(
    /Sitemap: https:\/\/agent-skills\.bespoketech\.com\.ng\/sitemap\.xml/,
  );

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const sitemapText = await sitemap.text();
  expect(sitemapText).toContain(`${siteUrl}/skills/bespoke-quality-workflow`);
  expect(sitemapText).not.toContain("?q=");

  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);
  expect(await manifest.json()).toMatchObject({
    name: "Bespoke Agent Skills",
    short_name: "BAS",
    start_url: "/",
  });

  for (const route of [
    "/downloads/bespoke-quality-workflow/0.1.1/bespoke-quality-workflow-0.1.1.zip",
    "/.well-known/skills/bespoke-quality-workflow/SKILL.md",
    "/llms.txt",
  ]) {
    const response = await request.get(route);
    expect(response.ok()).toBe(true);
    expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  }
});

test("root and skill-specific social cards are generated as shareable images", async ({
  request,
}) => {
  for (const route of [
    "/opengraph-image",
    "/twitter-image",
    "/skills/bespoke-quality-workflow/opengraph-image",
  ]) {
    const response = await request.get(route);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toContain("image/png");
    expect((await response.body()).byteLength).toBeGreaterThan(1_000);
  }
});
