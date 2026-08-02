# BAS SEO and indexing standard

## Purpose

Bespoke Agent Skills should be discoverable for concrete developer intent without presenting a machine endpoint, archive, or filtered result as a competing public page. Metadata describes the work that BAS actually publishes: portable Agent Skills packages, their sources, their boundaries, and their evidence.

This document is an operating standard, not evidence of search rankings, indexing, traffic, or provider certification.

## Indexable public pages

| Page             | Primary intent                                                         | Canonical URL     | Structured data                                                   |
| ---------------- | ---------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------- |
| `/`              | Provider-neutral Agent Skills and dependable AI-agent workflows        | `/`               | Organisation and WebSite                                          |
| `/skills`        | Searchable Agent Skills catalogue                                      | `/skills`         | CollectionPage and ItemList from validated catalogue metadata     |
| `/skills/[slug]` | A named skill, its source, permissions, evidence, and install command  | Its own skill URL | CreativeWork and BreadcrumbList from validated catalogue metadata |
| `/workflow`      | AI-agent software delivery workflow                                    | `/workflow`       | Inherited site entity only                                        |
| `/standards`     | Agent Skills quality, security, accessibility, and publishing standard | `/standards`      | Inherited site entity only                                        |
| `/docs`          | Install and use Agent Skills with the open Skills CLI                  | `/docs`           | Inherited site entity only                                        |
| `/about`         | BAS ownership and product boundary                                     | `/about`          | Inherited site entity only                                        |

Each page owns a unique title, description, canonical URL, Open Graph URL, and Twitter summary card. Skill metadata is never copied into a manually maintained website list: dynamic titles, descriptions, canonical paths, social-card content, structured data, and sitemap entries derive from the generated validated catalogue.

## URL and crawl policy

- Explorer filters remain shareable, for example `/skills?q=motion&category=motion`.
- A filtered explorer state uses canonical `/skills` and `noindex, follow`; it remains useful to a person without creating an unbounded set of duplicate search pages.
- `/robots.txt` allows crawl access and declares `/sitemap.xml`. It does not disallow machine-distribution paths, because a compliant crawler must be able to receive their response headers.
- Immutable archives under `/downloads/`, portable files under `/.well-known/`, and `/llms.txt` emit `X-Robots-Tag: noindex, nofollow`. They remain reachable by agents and direct links but do not compete with human catalogue pages in web search.
- The sitemap contains only canonical human pages. The homepage has priority `1`, the catalogue `0.9`, individual skills `0.8`, and explanatory pages `0.7`. Skill `lastModified` dates derive from their validated `updatedAt` metadata.

## Share cards and identity

Next metadata image routes generate 1200 by 630 pixel PNG cards for the site and every skill. They use the BAS neutral canvas, brand navy, and signal blue; their text is sourced from approved site or catalogue copy. The cards contain no fabricated product UI, adoption metrics, people, logos, compatibility proof, certifications, or decorative AI imagery.

## Content rules

- Write for an observable user job: install a portable skill, inspect a source package, understand a permission boundary, or learn the delivery workflow.
- Use the specific product terms that users need: `Agent Skills`, `portable`, `Skills CLI`, `AI-agent workflow`, `source`, `permissions`, and `verification evidence`.
- Do not add meta-keyword lists, doorway pages, generated location pages, hidden copy, or schema types that do not describe the visible page.
- Keep claims narrow. A `stable` or `beta` label comes from validated catalogue metadata; it is not a claim of universal provider compatibility or formal certification.

## Release and post-deployment checks

Before a release, run:

```bash
pnpm build
pnpm test:e2e
pnpm test:a11y
```

The SEO browser contract verifies page titles, descriptions, canonicals, Open Graph/Twitter metadata, filtered-page robots rules, JSON-LD, sitemap, robots, manifest, machine-endpoint headers, and generated share images.

After an authorised deployment, verify the live domain separately:

```bash
curl -I https://agent-skills.bespoketech.com.ng/skills
curl -I https://agent-skills.bespoketech.com.ng/.well-known/skills/index.json
curl https://agent-skills.bespoketech.com.ng/robots.txt
curl https://agent-skills.bespoketech.com.ng/sitemap.xml
```

Property verification, sitemap submission, live URL inspection, and any Search Console or Bing Webmaster activity require the relevant account and deployment authority. They are not performed by local build checks and must not be reported as complete until independently verified.
