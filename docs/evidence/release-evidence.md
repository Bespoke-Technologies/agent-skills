# BAS Release Evidence

Date: 2026-08-02

## Outcome

The repository contains a pnpm workspace with an eight-skill, manifest-driven Agent Skills catalogue; static public skill distribution; URL-backed explorer state; accessible light and dark themes; a typed Skills CLI command builder; and documented governance. The public site now has intent-specific metadata, canonical URLs, query-page index controls, generated social cards, structured data, a web manifest, and crawl-boundary headers for machine-distribution endpoints. No deployment, package publication, domain, DNS, secret, or repository mutation was performed.

## Blueprint acceptance mapping

| Acceptance criterion                                        | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Validated metadata is the source of public catalogue data   | `packages/catalog/src/load.ts`, generated catalogue, `test:catalog` (12 tests), and the 8-skill build.                                                                                                                                                                                                                                                                                                                                                                                |
| Invalid, duplicate, and missing metadata fail precisely     | `tests/catalog/validation.test.ts` (7 cases) and atomic generation regression.                                                                                                                                                                                                                                                                                                                                                                                                        |
| Generation cannot publish partial outputs                   | `tests/catalog/generation.test.ts` preserves prior output after a staged failure and keeps published archives immutable across CRLF/LF source checkouts.                                                                                                                                                                                                                                                                                                                              |
| Homepage, human routes, and responsive shell                | Production build generated 29 routes; responsive/order checks are in the 45-browser-test suite.                                                                                                                                                                                                                                                                                                                                                                                       |
| URL-backed search and filters                               | `catalogue.spec.ts` restores `q`, `category`, `status`, and `compatibility`, writes updates, and resets to `/skills`; SEO tests give filtered URLs `noindex,follow` and canonicalise them to `/skills`.                                                                                                                                                                                                                                                                               |
| Honest command construction and copy recovery               | 5 command unit tests; browser success/failure journey; isolated Skills CLI install/use fixture.                                                                                                                                                                                                                                                                                                                                                                                       |
| Light default and persistent dark theme                     | First-visit/reload browser journey; pre-paint explicit-choice script.                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Logo, image dimensions, and focus contract                  | `accessibility.spec.ts` checks intrinsic dimensions and focus in both themes. The header uses `assets/brand/bas-logo-concept.png`, the only supplied artwork. The four SVG variants previously tracked as production vectors were not supplied assets; they were drawn in-repo, and were removed on the owner's explicit instruction not to fabricate a logo. `BAS_LOGO_USAGE.md` now records the crop and light-plate rule and states that no reversed or monochrome variant exists. |
| Accessibility and mobile behaviour                          | 10 dedicated axe/focus/media tests in two themes; no overflow at 320/375/768/1024/1440.                                                                                                                                                                                                                                                                                                                                                                                               |
| Machine and human catalogue parity                          | Browser journey compares every well-known entry to its public page and portable `SKILL.md`.                                                                                                                                                                                                                                                                                                                                                                                           |
| Public SEO and sharing contract                             | `seo.spec.ts` verifies unique metadata, canonicals, Open Graph/Twitter cards, collection and detail JSON-LD, manifest, `robots.txt`, `sitemap.xml`, and X-Robots-Tag boundaries.                                                                                                                                                                                                                                                                                                      |
| Stable and beta skill truthfulness                          | Structural validation of 8 packages and the exercise records under `docs/evidence/skill-exercises/`.                                                                                                                                                                                                                                                                                                                                                                                  |
| Clean-install, formatting, command, and Lighthouse evidence | Exact results below and `docs/lighthouse-environment.md`.                                                                                                                                                                                                                                                                                                                                                                                                                             |

## Clean-install evidence (SEO pass)

The counts in this table predate the discovery-contract work recorded below and were not re-run from a clean copy. An isolated temporary copy was created without `.git`, `node_modules`, `.next`, or earlier reports. `pnpm install --frozen-lockfile` restored 790 packages with the lockfile already up to date and completed with exit code 0.

| Command              | Exit | Fresh result                                                         |
| -------------------- | ---: | -------------------------------------------------------------------- |
| `pnpm format:check`  |    0 | Prettier clean.                                                      |
| `pnpm lint`          |    0 | No errors or warnings.                                               |
| `pnpm typecheck`     |    0 | Catalog and site pass.                                               |
| `pnpm test`          |    0 | 4 files, 15 tests.                                                   |
| `pnpm test:catalog`  |    0 | 2 files, 9 tests.                                                    |
| `pnpm test:skills`   |    0 | 8 packages validated.                                                |
| `pnpm build`         |    0 | 8 skills generated; 29 Next routes generated.                        |
| `pnpm test:e2e`      |    0 | 44 Chromium tests, including five SEO contracts.                     |
| `pnpm test:a11y`     |    0 | 10 axe/focus/media tests.                                            |
| `pnpm test:commands` |    0 | 8 discovered; 1 isolated Codex install and 1 temporary use verified. |

The final-source clean sequence used the declared compatible host runtime Node 24.18.0. A fresh source-worktree Lighthouse run exited 1 solely because its local synthetic Performance scores did not meet the configured threshold: 88 on `/`, 94 on `/skills`, and 85 on `/skills/bespoke-quality-workflow`. That same run recorded Accessibility, Best Practices, and SEO at 100 for all three routes. A quiet CI runner or deployed preview audit is still required before claiming the performance target is closed.

## Discovery-contract pass evidence

Run in the working repository against a local production build, not from a fresh `--frozen-lockfile` copy. See `docs/evidence/discovery-contract.md` for the install matrix.

| Gate                                  | Exit | Result                                    |
| ------------------------------------- | ---: | ----------------------------------------- |
| `prettier --check .`                  |    0 | Clean.                                    |
| `eslint .`                            |    0 | No errors or warnings.                    |
| `tsc --noEmit` (site, catalog)        |    0 | Both pass.                                |
| `vitest run`                          |    0 | 5 files, 18 tests.                        |
| `tsx scripts/validate-skills.mts`     |    0 | 8 packages validated.                     |
| `tsx scripts/test-commands.mts`       |    0 | Both stages, including the HTTP contract. |
| `next build`                          |    0 | 29 routes.                                |
| `playwright test --project=chromium`  |    0 | 45 Chromium tests.                        |
| axe, 5 routes x light/dark x 1440/375 |   -- | 0 violations.                             |

Lighthouse was not re-run in this pass, so the outstanding performance-evidence gap below is unchanged.

## Self-review

Question: “How could this product appear correct while lying to a developer or agent?”

- Catalogue drift: avoided by generating the TypeScript catalogue, public JSON, well-known files, and archives from the same validated skill roots; browser parity covers every entry.
- Untested commands: avoided by sharing typed command construction with the UI and exercising the actual Skills CLI in an isolated fixture.
- Hidden missing files or partial generation: loader checks declared files and atomic-generation testing protects prior output.
- Theme and keyboard claims: light default, persisted dark state, both-theme axe, visible focus, mobile controls, and visual snapshots are covered.
- Copy claims: the success message waits for Clipboard resolution; rejection exposes manual recovery.
- Unsupported claims: no metrics, testimonials, certifications, provider proof, live deployment, or security-audit claim is made. Beta limitations remain visible in manifest data.
- Search claims: only distinct public route intent is indexable; filtered catalogue URLs remain shareable but cannot compete with the canonical explorer. Distribution artifacts are crawl-restricted with response headers rather than being falsely presented as landing pages.

## Boundaries and not-done work

- The brand-asset conflict is resolved: the supplied PNG is the sole logo asset and the fabricated SVG variants were removed on instruction. Lighthouse performance evidence remains outstanding.
- No DNS/domain mutation, package publication, repository push, pull request, or merge was authorized or performed.
- The local Node 22 Lighthouse performance threshold is not verified. The final shared source-worktree Lighthouse result is also variable; its clean functional, accessibility, command, and build gates are verified.
- The fresh Lighthouse run remains below the configured Performance gate (88/94/85) despite 100 SEO, accessibility, and best-practices scores; it is a release-evidence gap, not a passing performance claim.
- Lighthouse is a local desktop synthetic audit, not production field data.
- A quiet CI runner or deployed preview Lighthouse audit is required to close the remaining performance-evidence gap.
- Search Console, indexing, rich-result eligibility, social-crawler fetches, and production response headers cannot be verified until a deployed domain and relevant property access are authorised.
- The blueprint still describes an SVG wordmark/mark treatment. That section is superseded: those variants were fabricated rather than supplied, and the owner directed that only `bas-logo-concept.png` be used. The blueprint should be updated to match.
- The blueprint's `Current remote` still names `Kingsley-A1/bespoke-technologies`; the checked repository remote is `Bespoke-Technologies/agent-skills`. The implementation is aligned with the blueprint's target remote, so this is a stale documentation field retained pending an approved blueprint version/decision-log update.
- Assistive-technology testing with human users and live external-link/deployment checks remain outside this local evidence set.
