+# Agent Skills SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `executing-plans` for inline execution. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every BAS public page discoverable, canonical, shareable, semantically described, and protected from duplicate-indexing without introducing unsupported claims.

**Architecture:** Keep SEO data server-rendered and derive dynamic skill-page metadata from the validated generated catalogue. A small site-identity module will own absolute URL construction and metadata defaults; route pages will supply their intent-specific title, description, canonical URL, and JSON-LD. Next file conventions will generate Open Graph/Twitter cards, a web manifest, robots output, and the sitemap.

**Tech Stack:** Next.js 16 App Router Metadata API, React Server Components, TypeScript, Playwright.

## Global Constraints

- Preserve the approved route structure, anchor IDs, navigation labels, BAS wordmark, Inter/JetBrains Mono font choice, and BAS colour contract.
- Use `https://agent-skills.bespoketech.com.ng` as the sole production origin.
- Keep all SEO claims grounded in validated catalogue data and existing release evidence; do not add rankings, certification, adoption, or compatibility claims.
- Keep filter URLs shareable for users but canonicalise filtered explorer states to `/skills` and mark them `noindex,follow`.
- Allow crawlers to retrieve machine distribution endpoints, but emit `X-Robots-Tag: noindex, nofollow` for archives, portable files, and `llms.txt` so they do not compete with human catalogue pages.
- Test observable HTML, headers and metadata routes first; do not rely on implementation-only unit assertions.

---

### Task 1: Define the SEO regression contract

**Files:**

- Create: `apps/site/e2e/seo.spec.ts`
- Modify: `docs/superpowers/plans/2026-08-02-agent-skills-seo.md`

**Interfaces:**

- Consumes: public routes, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/opengraph-image`, dynamic skill routes, generated catalogue.
- Produces: browser-level proof for titles, descriptions, canonicals, social metadata, JSON-LD, crawl headers, sitemap coverage and manifest identity.

- [ ] **Step 1: Write the failing SEO browser tests**

```ts
test("public pages have distinct canonical metadata", async ({ page }) => {
  await page.goto("/docs");
  await expect(page).toHaveTitle("Install & use Agent Skills | BAS");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://agent-skills.bespoketech.com.ng/docs",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
});

test("filtered explorer states are shareable but not indexable", async ({ page }) => {
  await page.goto("/skills?q=motion");
  await expect(page.locator('meta[name="robots"]')).toContainText("noindex");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://agent-skills.bespoketech.com.ng/skills",
  );
});
```

- [ ] **Step 2: Run the SEO test before implementation**

Run: `corepack pnpm exec playwright test apps/site/e2e/seo.spec.ts --project=chromium`

Expected: FAIL because static route metadata, social images, JSON-LD, manifest, and artifact headers do not yet exist.

- [ ] **Step 3: Record the expected missing-contract failures in the plan checklist**

Run: `git diff -- apps/site/e2e/seo.spec.ts`

Expected: the test asserts user-visible metadata and HTTP headers rather than private helper implementation.

### Task 2: Build a single server-side SEO foundation

**Files:**

- Create: `apps/site/src/lib/site.ts`
- Create: `apps/site/src/components/json-ld.tsx`
- Modify: `apps/site/src/app/layout.tsx`
- Modify: `apps/site/next.config.ts`
- Create: `apps/site/src/app/manifest.ts`
- Test: `apps/site/e2e/seo.spec.ts`

**Interfaces:**

- Consumes: the approved public origin and BAS brand identity.
- Produces: `siteUrl(path)`, `pageMetadata(input)`, `JsonLd`, default organisation/site JSON-LD, web manifest, root canonical/social defaults, and `X-Robots-Tag` headers.

- [ ] **Step 1: Implement only the test-requested identity and metadata helpers**

```ts
export const SITE_URL = "https://agent-skills.bespoketech.com.ng";
export const SITE_NAME = "Bespoke Agent Skills";

export function siteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  robots?: Metadata["robots"];
}): Metadata {
  /* title, description, canonical, Open Graph, Twitter */
}
```

- [ ] **Step 2: Add escaped JSON-LD rendering and root entities**

```tsx
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replaceAll("<", "\\u003c"),
      }}
    />
  );
}
```

Render only an `Organization` and `WebSite` with verified name, URL, GitHub repository, and approved mark URL.

- [ ] **Step 3: Add manifest and non-indexing headers for distribution artifacts**

```ts
{ source: "/downloads/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }
```

Apply the same header to `/.well-known/:path*` and `/llms.txt`; do not block these paths in `robots.txt`, so compliant crawlers can receive the header.

- [ ] **Step 4: Re-run the focused test**

Run: `corepack pnpm exec playwright test apps/site/e2e/seo.spec.ts --project=chromium`

Expected: remaining failures only identify per-route metadata, dynamic cards, JSON-LD, or sitemap details not yet implemented.

### Task 3: Add intentional page and skill SEO

**Files:**

- Modify: `apps/site/src/app/page.tsx`
- Modify: `apps/site/src/app/skills/page.tsx`
- Modify: `apps/site/src/app/skills/[slug]/page.tsx`
- Modify: `apps/site/src/app/workflow/page.tsx`
- Modify: `apps/site/src/app/standards/page.tsx`
- Modify: `apps/site/src/app/docs/page.tsx`
- Modify: `apps/site/src/app/about/page.tsx`
- Test: `apps/site/e2e/seo.spec.ts`

**Interfaces:**

- Consumes: `pageMetadata`, `JsonLd`, and `catalogue.skills`.
- Produces: unique titles/descriptions/canonicals/Open Graph URLs for each static page; a catalogue-derived detail-page contract; truthful `CollectionPage`, `ItemList`, `CreativeWork`, and `BreadcrumbList` JSON-LD.

- [ ] **Step 1: Add unique static-page metadata, beginning with the failing docs assertion**

```ts
export const metadata = pageMetadata({
  title: "Install & use Agent Skills",
  description:
    "Install, inspect, update, and contribute provider-neutral Agent Skills packages with the open Skills CLI.",
  path: "/docs",
});
```

Use concise, distinct intent for home, explorer, workflow, standards, docs, and about pages. Do not add keyword lists or duplicate home descriptions.

- [ ] **Step 2: Generate metadata for the explorer query state and dynamic skill pages**

```ts
const hasFilters = Boolean(params.q || params.category || params.status || params.compatibility);
return pageMetadata({
  title: "Agent Skills catalogue",
  description:
    "Search validated, portable Agent Skills packages by workflow, maturity, and compatibility.",
  path: "/skills",
  robots: hasFilters ? { index: false, follow: true } : undefined,
});
```

For each skill, derive title, summary, canonical route, date, version and status from the generated catalogue; use no hard-coded skill lists.

- [ ] **Step 3: Render only supported structured data**

```ts
const skillJsonLd = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: skill.title,
  description: skill.summary,
  version: skill.version,
  dateModified: skill.updatedAt,
  url: siteUrl(`/skills/${skill.slug}`),
  isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
};
```

Attach a breadcrumb list on each skill page and a `CollectionPage` plus `ItemList` to the explorer, with every item sourced from the validated catalogue.

- [ ] **Step 4: Re-run the focused test**

Run: `corepack pnpm exec playwright test apps/site/e2e/seo.spec.ts --project=chromium`

Expected: only share-image and sitemap assertions remain, if any.

### Task 4: Generate social cards and a purposeful sitemap

**Files:**

- Create: `apps/site/src/app/opengraph-image.tsx`
- Create: `apps/site/src/app/twitter-image.tsx`
- Create: `apps/site/src/app/skills/[slug]/opengraph-image.tsx`
- Create: `apps/site/src/app/skills/[slug]/twitter-image.tsx`
- Modify: `apps/site/src/app/sitemap.ts`
- Modify: `apps/site/src/app/robots.ts`
- Test: `apps/site/e2e/seo.spec.ts`

**Interfaces:**

- Consumes: approved BAS navy/blue/neutral identity, skill title/summary/status/version, `SITE_URL`, and catalogue `updatedAt` values.
- Produces: static 1200×630 Open Graph/Twitter cards for the site and every skill, correct `robots.txt`, and sitemap entries with accurate last-modified dates and priorities.

- [ ] **Step 1: Implement compact, identity-consistent image cards**

```tsx
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

return new ImageResponse(
  <div style={{ display: "flex", background: "#FDFDFD" }}>
    {/* BAS name, angled blue signal rail, route-specific truthful title and supporting copy */}
  </div>,
  size,
);
```

Keep text large and sparse, use only approved BAS colours, and avoid fabricated dashboard imagery, logos, user metrics, or AI decoration.

- [ ] **Step 2: Make the sitemap source-aware**

```ts
{
  url: siteUrl(`/skills/${skill.slug}`),
  lastModified: new Date(`${skill.updatedAt}T00:00:00Z`),
  changeFrequency: "monthly",
  priority: 0.8,
}
```

Give the homepage priority `1`, main catalogue `0.9`, top-level explanatory pages `0.7`, and public skill pages `0.8`.

- [ ] **Step 3: Verify the entire SEO contract passes**

Run: `corepack pnpm exec playwright test apps/site/e2e/seo.spec.ts --project=chromium`

Expected: PASS; assertions prove metadata, cards, JSON-LD, sitemap, robots, manifest, canonical behaviour and crawl headers.

### Task 5: Document operating guidance and run release checks

**Files:**

- Create: `docs/seo.md`
- Modify: `docs/evidence/release-evidence.md`
- Test: `apps/site/e2e/seo.spec.ts`, `apps/site/e2e/accessibility.spec.ts`

**Interfaces:**

- Consumes: rendered metadata and release commands.
- Produces: a truthful intent map, indexing policy, deployment/Search Console handoff checklist, and fresh verification record.

- [ ] **Step 1: Write the SEO operating guide**

Document page intent, canonical/indexing rules, generated metadata sources, structured-data boundaries, required post-deployment validation, and explicitly state that Search Console/property verification and live crawl results require deployment authority.

- [ ] **Step 2: Run code-quality and browser checks**

Run: `pnpm format:check; pnpm lint; pnpm typecheck; pnpm test; pnpm test:catalog; pnpm build; pnpm test:e2e; pnpm test:a11y; git diff --check`

Expected: every command exits `0`. Run Lighthouse separately and report its actual outcome without treating a local host performance deviation as a passing release gate.

- [ ] **Step 3: Perform the SEO/UI self-review**

Check the rendered source and share images for canonical drift, duplicate descriptions, unsupported schema/claims, missing image dimensions, broken focus styling, filtered pages marked indexable, or distribution artifacts competing with public pages.

- [ ] **Step 4: Record actual evidence and limitations**

Update `docs/evidence/release-evidence.md` with commands, exit codes, test counts, rendered-route checks and any non-verifiable live search/deployment boundary.

## Acceptance Mapping

| Blueprint criterion                                              | Implementation task | Evidence                                                          |
| ---------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------- |
| §21 metadata, canonical URLs, Open Graph images, sitemap, robots | Tasks 2–4           | `seo.spec.ts`, production build, rendered metadata routes         |
| §21 static/server rendering and limited client surface           | Tasks 2–4           | server-only modules; build output                                 |
| §21 explicit image sizing / no layout shift                      | Task 4              | Next generated 1200×630 cards; existing image-layout E2E check    |
| §25 routes exist and remain coherent                             | Task 3              | unique title/description/canonical tests across all public routes |
| §25 catalogue remains metadata-driven                            | Task 3              | catalogue-derived skill metadata/JSON-LD; catalogue tests         |
| §22 machine endpoints and human pages agree                      | Tasks 3–4           | sitemap + detail-page assertions against generated catalogue      |
| §20 no invented proof or unsupported claims                      | Tasks 2–5           | structured-data/copy review and documented source boundaries      |
| §22 production gates and Lighthouse deviations reported          | Task 5              | fresh command exits and evidence record                           |
