# BAS End-to-End Build Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `executing-plans` for inline task-by-task execution. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static, accessible, manifest-driven Agent Skills catalogue and distribution site whose human pages, machine endpoints, commands, and portable skill files have one validated source of truth.

**Architecture:** `skills/<slug>/` holds portable `SKILL.md`, generated `agents/openai.yaml`, and `catalog.json`. `@bas/catalog` parses every package, verifies declared files, and atomically writes a generated TypeScript catalogue plus public distribution assets. Next.js statically renders server pages from that generated catalogue; small client islands own theme, search, filters, command selection, copy feedback, and the mobile menu.

**Tech Stack:** Node 22 LTS, pnpm 10, TypeScript 5.8, Next.js 16 App Router, React 19, Tailwind CSS 4, Zod, Vitest, Testing Library, Playwright, axe-core, Prettier, ESLint, Lighthouse CI.

## Global Constraints

- Preserve the approved blueprint and the unrelated edit in `BAS_END_TO_END_BUILD_PROMPT.md`.
- Pin package versions through `packageManager`, `engines`, and `pnpm-lock.yaml`; do not add a database, accounts, payments, CMS, or BAS wrapper CLI.
- Make `skills/**` plus validated `catalog.json` data the only public capability source; never put a maintained skill array in a UI module.
- Default first visit to light regardless of OS preference. Persist an explicit choice before paint and test both themes.
- Use the exact tokens in Blueprint Section 14, with blue reserved for action, focus, selection, and BAS signal. Use no purple-blue gradient, invented social proof, metrics, certification, or compatibility claim.
- Self-host Inter Variable and JetBrains Mono. Use static/server rendering by default; keep interactive code in small client components.
- Run a failing test before every behaviour implementation, diagnose any failure before changing production code, and run fresh verification before checkpoint, commit, or completion claims.
- Do not deploy, alter DNS, publish packages, transfer the repository, or merge without later explicit authority.

## File Structure

| Path                                                                              | Responsibility                                                                                         |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `package.json`, `pnpm-workspace.yaml`, `.npmrc`, `.node-version`                  | Workspace contract, pinned package manager, reproducible commands.                                     |
| `packages/catalog/src/*`                                                          | Schema, file-safe loader, typed search/filter helpers, command builder, atomic distribution generator. |
| `packages/catalog/generated/catalog.ts`                                           | Generated skill data consumed by site and never hand-edited.                                           |
| `skills/<slug>/*`                                                                 | Canonical portable skills and their public metadata.                                                   |
| `scripts/catalog.mts`, `scripts/validate-skills.mts`, `scripts/test-commands.mts` | Deterministic repository entry points.                                                                 |
| `apps/site/src/app/*`                                                             | Static routes, metadata, machine endpoints, layout, globals.                                           |
| `apps/site/src/components/*`                                                      | Typed primitives and isolated client interactions.                                                     |
| `apps/site/public/*`                                                              | Self-hosted fonts, SVG logo assets, generated public skill files and archives.                         |
| `tests/catalog/*`, `tests/skills/*`, `tests/commands/*`                           | Cross-package validation and truthful command coverage.                                                |
| `apps/site/e2e/*`                                                                 | Browser, axe, responsive and logo-regression journeys.                                                 |
| `docs/*`                                                                          | Public installation, standards, contribution, security, logo, evidence, and Lighthouse documentation.  |

## Acceptance Mapping

| Blueprint acceptance criterion                                            | Implementing tasks | Evidence                                                  |
| ------------------------------------------------------------------------- | ------------------ | --------------------------------------------------------- |
| Generated catalogue; adding a valid package changes site without UI edits | 2, 3, 12           | `tests/catalog/generation.test.ts`, build output          |
| Duplicate, invalid version, traversal path, missing file fail precisely   | 2, 3               | `tests/catalog/validation.test.ts`                        |
| Required human routes and exact homepage sequence                         | 8, 9, 10           | route tests, Playwright home journey                      |
| Keyboard, pointer, mobile search/filter URL state and empty reset         | 9, 14              | `skills-explorer.spec.ts`, axe suite                      |
| Deterministic install/use command and truthful copy outcomes              | 4, 10, 14          | unit command tests, `commands.spec.ts`                    |
| Light first visit, persistent dark, no flash                              | 6, 7, 14           | `theme.spec.ts`, Playwright theme journey                 |
| Token ratio, blue restraint, complete semantic states                     | 6, 7, 15           | token review and visual screenshots                       |
| Original clean SVG logo and responsive header evidence                    | 5, 14              | SVG source review, `logo.spec.ts` snapshots               |
| Widths 320, 375, 768, 1024, 1440 without overflow                         | 7, 14              | responsive Playwright suite and screenshots               |
| WCAG 2.2 AA, axe, keyboard, reduced motion                                | 7, 14, 15          | axe suite and manual inspection record                    |
| Well-known index, direct files, llms.txt, immutable downloads             | 3, 11, 13          | distribution tests and generated output                   |
| Stable and beta skills complete, validated, honest                        | 11, 12, 13         | structural validator, forward exercises, evidence records |
| Current Skills CLI commands exercised                                     | 4, 13              | isolated CLI fixture and `test:commands`                  |
| Clean install gates and Lighthouse result/deviation                       | 1, 15              | exact command log in `docs/evidence/release-evidence.md`  |
| No invented claims or unverified deployment result                        | 8, 11, 15          | copy review, `docs/evidence/release-evidence.md`          |

---

### Task 1: Create the pinned pnpm workspace and quality-command contract

**Files:**

- Create: `package.json`, `pnpm-workspace.yaml`, `.npmrc`, `.node-version`, `tsconfig.base.json`, `eslint.config.mjs`, `prettier.config.mjs`, `vitest.workspace.ts`, `playwright.config.ts`, `lighthouserc.cjs`
- Modify: `.gitignore`
- Test: `tests/tooling/workspace.test.ts`

**Interfaces:**

- Produces workspace names `@bas/catalog` and `@bas/site`; root scripts `format:check`, `lint`, `typecheck`, `test`, `test:catalog`, `test:skills`, `build`, `test:e2e`, `test:a11y`, `test:commands`, and `lighthouse`.

- [ ] **Step 1: Write the failing workspace contract test.**

```ts
test("declares the required release commands and pinned manager", async () => {
  const manifest = await readJson("package.json");
  expect(manifest.packageManager).toMatch(/^pnpm@10\./);
  expect(Object.keys(manifest.scripts)).toEqual(
    expect.arrayContaining([
      "format:check",
      "lint",
      "typecheck",
      "test",
      "test:catalog",
      "test:skills",
      "build",
      "test:e2e",
      "test:a11y",
      "test:commands",
      "lighthouse",
    ]),
  );
});
```

- [ ] **Step 2: Run `pnpm vitest run tests/tooling/workspace.test.ts`; verify it fails because the manifest does not exist.**
- [ ] **Step 3: Add the workspace manifests, exact resolved dependencies, TypeScript strict options, and root scripts. Exclude generated reports but retain generated catalogue source needed for builds.**
- [ ] **Step 4: Run the test and `pnpm install`; record the lockfile resolution and active runtime.**
- [ ] **Step 5: Self-review. Confirm no second framework, floating runtime dependency, production database, or command alias was introduced.**

### Task 2: Define the catalogue data contract and safe package loader

**Files:**

- Create: `packages/catalog/package.json`, `packages/catalog/tsconfig.json`, `packages/catalog/src/schema.ts`, `packages/catalog/src/frontmatter.ts`, `packages/catalog/src/paths.ts`, `packages/catalog/src/load.ts`, `packages/catalog/src/types.ts`, `packages/catalog/src/index.ts`
- Test: `tests/catalog/validation.test.ts`, `tests/catalog/fixtures/valid-skill/**`, `tests/catalog/fixtures/missing-file/**`, `tests/catalog/fixtures/duplicate-name/**`

**Interfaces:**

- Produces `loadCatalog(root: string): Promise<Catalogue>`, `CatalogSkill`, and `CatalogValidationError` with `file` and `field` properties.
- Consumes each package's `SKILL.md` frontmatter and `catalog.json`.

- [ ] **Step 1: Write failing tests for a valid skill, an unknown status, malformed semver, a non-matching directory/frontmatter name, traversal path, and a declared missing file.**

```ts
await expect(loadCatalog(fixture("missing-file"))).rejects.toMatchObject({
  file: expect.stringMatching(/catalog\.json$/),
  field: "files[0]",
});
```

- [ ] **Step 2: Run `pnpm vitest run tests/catalog/validation.test.ts`; verify each case fails for the missing loader.**
- [ ] **Step 3: Implement Zod schemas and loader checks. Resolve every declared relative file under its skill directory, reject absolute or escaped paths, parse frontmatter, and sort results by featured then title.**
- [ ] **Step 4: Run catalogue tests and inspect every reported file/field error for precision.**
- [ ] **Step 5: Self-review. Confirm schema rejects unknown status/category values and no loader executes a skill script.**

### Task 3: Implement atomic catalogue and distribution generation

**Files:**

- Create: `packages/catalog/src/generate.ts`, `packages/catalog/src/archive.ts`, `packages/catalog/generated/catalog.ts`, `scripts/catalog.mts`, `scripts/validate-skills.mts`
- Test: `tests/catalog/generation.test.ts`, `tests/catalog/atomicity.test.ts`, `tests/distribution/endpoints.test.ts`

**Interfaces:**

- Produces `generateCatalog(options): Promise<GenerationReport>` and public paths `catalog.json`, `.well-known/skills/index.json`, `.well-known/skills/<slug>/SKILL.md`, `llms.txt`, and `downloads/<slug>/<version>/<slug>-<version>.zip`.
- Consumes `loadCatalog` only after all packages validate.

- [ ] **Step 1: Write a failing atomicity test that seeds old output, introduces one invalid package, runs generation, and asserts the old output is byte-for-byte unchanged.**

```ts
await expect(generateCatalog(options)).rejects.toMatchObject({ field: "version" });
expect(await readFile(oldOutput)).toEqual(before);
```

- [ ] **Step 2: Run `pnpm vitest run tests/catalog/atomicity.test.ts`; verify the generator is absent.**
- [ ] **Step 3: Generate all outputs in a temporary sibling directory after successful validation, verify archive entries and size limits, then replace each destination only after all writes complete. Emit generated TypeScript through stable JSON serialization.**
- [ ] **Step 4: Run catalogue and distribution tests.**
- [ ] **Step 5: Self-review. Confirm an invalid skill cannot silently disappear and every public file hashes to canonical source content.**

### Task 4: Make the Skills CLI command contract executable

**Files:**

- Create: `packages/catalog/src/commands.ts`, `scripts/test-commands.mts`, `tests/commands/command-builder.test.ts`, `tests/commands/cli-contract.test.ts`
- Modify: `package.json`

**Interfaces:**

- Produces `buildSkillCommand(input: { mode: 'install' | 'temporary'; scope: 'project' | 'global'; agent: string | '*'; skill: string; shell: 'posix' | 'powershell' }): CommandSpec`.
- `CommandSpec` contains `command`, `explanation`, and `wrappedCommand`.

- [ ] **Step 1: Write failing tests for project installation, global all-agent installation, single-agent installation, temporary use, multiline POSIX formatting, and PowerShell backtick formatting.**

```ts
expect(
  buildSkillCommand({
    mode: "temporary",
    scope: "project",
    agent: "*",
    skill: "bespoke-evidence-gate",
    shell: "posix",
  }).command,
).toBe("npx skills use https://agent-skills.bespoketech.com.ng --skill bespoke-evidence-gate");
```

- [ ] **Step 2: Run `pnpm vitest run tests/commands/command-builder.test.ts`; verify the module is absent.**
- [ ] **Step 3: Implement pure command construction from typed inputs. Omit scope and agent flags only where the current CLI contract does not support or need them. Make `scripts/test-commands.mts` run `npx skills --help`, assert required flags, list the local source, and perform isolated temporary-use/install exercises.**
- [ ] **Step 4: Run `pnpm test:commands` against a temporary fixture outside the repository.**
- [ ] **Step 5: Self-review. Confirm the UI cannot construct an untested command and copy does not report success before the Clipboard API resolves.**

### Task 5: Reconstruct the BAS production identity assets

**Files:**

- Create: `assets/brand/bas-wordmark-light.svg`, `assets/brand/bas-wordmark-dark.svg`, `assets/brand/bas-mark-light.svg`, `assets/brand/bas-mark-dark.svg`, `assets/brand/BAS_LOGO_USAGE.md`
- Test: `apps/site/e2e/logo.spec.ts`

**Interfaces:**

- Produces accessible SVG assets with `viewBox`, `title`, safe-area, colour variants, and documented 120px wordmark / 28px compact minimums.

- [ ] **Step 1: Write a failing screenshot test for the light and dark header at 1440px and 320px.**
- [ ] **Step 2: Run `pnpm playwright test apps/site/e2e/logo.spec.ts`; verify it fails before the header/assets exist.**
- [ ] **Step 3: Draw the B, A, and S with flat paths manually. Use `#0B1F3A` plus `#0A84FF` in light, token-approved pale lettering plus blue signal in dark, and an A-signal compact mark that stays readable. Do not trace or embed the raster.**
- [ ] **Step 4: Add usage documentation with safe area, variants, minimum sizes, colour values, and a statement that the PNG remains direction reference only.**
- [ ] **Step 5: Run the focused visual test after the shell exists.**

### Task 6: Establish tokens, self-hosted fonts, and flash-free theme infrastructure

**Files:**

- Create: `apps/site/package.json`, `apps/site/tsconfig.json`, `apps/site/next.config.ts`, `apps/site/postcss.config.mjs`, `apps/site/src/app/globals.css`, `apps/site/src/app/layout.tsx`, `apps/site/src/app/theme-script.tsx`, `apps/site/src/components/theme-provider.tsx`, `apps/site/src/components/theme-toggle.tsx`, `apps/site/public/fonts/Inter-Variable.woff2`, `apps/site/public/fonts/JetBrainsMono-Variable.woff2`
- Test: `apps/site/src/components/theme-toggle.test.tsx`, `apps/site/e2e/theme.spec.ts`

**Interfaces:**

- Produces CSS semantic tokens under `:root` and `[data-theme='dark']`, `ThemeProvider`, and `ThemeToggle` with explicit action labels.

- [ ] **Step 1: Write failing unit tests for an accessible action label and a Playwright test that asserts initial `data-theme='light'`, toggles dark, reloads, and retains dark.**
- [ ] **Step 2: Run unit and browser tests; verify failures are due to missing providers/components.**
- [ ] **Step 3: Implement token values exactly from the blueprint, local `@font-face` rules, `color-scheme`, a short blocking pre-paint script that reads only `bas-theme`, and a client provider that persists only valid explicit choices.**
- [ ] **Step 4: Run focused tests in both themes.**
- [ ] **Step 5: Self-review. Check no system font dependency, OS-theme default, decorative semantic colour, or first-paint theme mismatch exists.**

### Task 7: Build accessible primitives and the responsive application shell

**Files:**

- Create: `apps/site/src/components/{button,icon-button,link-button,badge,card,command-block,copy-button,filter-chip,search-field,select,tabs,drawer,dialog,tooltip,empty-state,status-notice,prose,page-header,section-header,app-header,footer,mobile-navigation}.tsx`, `apps/site/src/components/index.ts`
- Test: `apps/site/src/components/*.test.tsx`, `apps/site/e2e/shell.spec.ts`

**Interfaces:**

- Produces typed component variants with an 8px rhythm, 8/12/16px radii, 44px mobile targets, keyboard focus, disabled/loading states, and `data-state` attributes.

- [ ] **Step 1: Write failing tests for Button disabled/loading semantics, CopyButton failure announcement, Drawer Escape/focus return, and ThemeToggle action name.**
- [ ] **Step 2: Run component tests; verify each fails before its primitive exists.**
- [ ] **Step 3: Implement primitives using semantic HTML, `aria-live` regions only for dynamic status, visible token focus rings, and a compact header that retains wordmark, search, theme, and menu at 320px. Avoid nested card decoration where spacing/dividers work.**
- [ ] **Step 4: Run component and shell tests at 320, 768, and 1440px.**
- [ ] **Step 5: Self-review. Confirm no mouse-only control, icon-only unnamed button, focus trap leak, wrapped desktop navigation, or dense mobile header.**

### Task 8: Implement static human routes and honest public content

**Files:**

- Create: `apps/site/src/app/page.tsx`, `apps/site/src/app/workflow/page.tsx`, `apps/site/src/app/standards/page.tsx`, `apps/site/src/app/docs/page.tsx`, `apps/site/src/app/about/page.tsx`, `apps/site/src/app/not-found.tsx`, `apps/site/src/app/robots.ts`, `apps/site/src/app/sitemap.ts`, `apps/site/src/app/opengraph-image.tsx`, `apps/site/src/lib/site.ts`
- Test: `apps/site/e2e/routes.spec.ts`, `apps/site/e2e/home-order.spec.ts`

**Interfaces:**

- Consumes generated `catalogue` from `@bas/catalog/generated/catalog` and never defines skill capability data locally.

- [ ] **Step 1: Write a failing homepage-order test for header, hero, trust strip, featured explorer, workflow, quality standard, how-it-works, open-source CTA, and footer in that order.**
- [ ] **Step 2: Run the test; verify it fails before route content exists.**
- [ ] **Step 3: Render server-first routes using accurate copy from the blueprint. Include only real links: source repository, contribution docs, security-reporting route, and public domain text. Use a concise asymmetric editorial split in the neutral product style, without gradients, fake product UI, testimonials, or invented proof.**
- [ ] **Step 4: Run route and order tests.**
- [ ] **Step 5: Self-review all visible strings for unsupported compatibility, adoption, security, or completion language.**

### Task 9: Implement the catalogue explorer with URL state and keyboard search

**Files:**

- Create: `apps/site/src/app/skills/page.tsx`, `apps/site/src/components/skills-explorer.tsx`, `apps/site/src/components/skill-card.tsx`, `apps/site/src/lib/catalogue-query.ts`
- Test: `apps/site/src/lib/catalogue-query.test.ts`, `apps/site/e2e/skills-explorer.spec.ts`

**Interfaces:**

- Produces `parseCatalogueQuery(searchParams)`, `filterSkills(skills, query)`, and an explorer that uses `q`, `category`, `status`, and `compatibility` URL parameters.

- [ ] **Step 1: Write failing tests for title/summary/tag/category search, each filter, combined shareable URL state, result-live count, empty explanation, reset, and keyboard search-to-detail navigation.**
- [ ] **Step 2: Run unit and focused browser tests; verify failures represent missing query helpers/UI.**
- [ ] **Step 3: Implement local search in a client island and URL synchronization with `router.replace`. Render every card from generated data. Use a mobile drawer for filters and desktop controls without duplicating catalogue definitions.**
- [ ] **Step 4: Run focused suites.**
- [ ] **Step 5: Self-review. Confirm no stale results, filter state not in URL, inaccessible result change, manual card list, or empty-state dead end.**

### Task 10: Implement detail pages, source display, and command-builder interaction

**Files:**

- Create: `apps/site/src/app/skills/[slug]/page.tsx`, `apps/site/src/app/skills/[slug]/not-found.tsx`, `apps/site/src/components/skill-detail.tsx`, `apps/site/src/components/command-builder.tsx`, `apps/site/src/components/source-preview.tsx`
- Test: `apps/site/src/components/command-builder.test.tsx`, `apps/site/e2e/skill-detail.spec.ts`, `apps/site/e2e/commands.spec.ts`

**Interfaces:**

- Consumes `CatalogSkill` and `buildSkillCommand`; dynamic params only resolve known generated slugs.

- [ ] **Step 1: Write failing tests that a stable page exposes source, version, permissions, network access, evidence, known limits, declared files, and command. Add browser tests for deterministic option changes, successful copy announcement, and a injected Clipboard rejection recovery notice.**
- [ ] **Step 2: Run focused tests; verify they fail before the detail experience exists.**
- [ ] **Step 3: Implement server detail layout and an isolated command-builder client component. Make all option labels explain the difference. Preserve clipboard error detail and offer selectable command text when copying fails.**
- [ ] **Step 4: Run focused suites.**
- [ ] **Step 5: Self-review. Confirm source preview is generated from real `SKILL.md`, archive link has matching version, and no copy state lies.**

### Task 11: Author stable skills with approved creator tooling

**Files:**

- Create: `skills/bespoke-quality-workflow/**`, `skills/bespoke-repository-intake/**`, `skills/bespoke-evidence-gate/**`, `docs/evidence/skill-exercises/stable-skills.md`
- Test: `tests/skills/stable-skills.test.ts`

**Interfaces:**

- Each folder has matching hyphen-case `SKILL.md` metadata, generated `agents/openai.yaml`, `catalog.json`, and only necessary one-level references.

- [ ] **Step 1: Use `skill-creator/scripts/init_skill.py` three times with deterministic interface values; preserve its generated metadata layout.**
- [ ] **Step 2: Write failing tests that assert exact package names, valid frontmatter, evidence record presence, stable status, and factual permission/network/limitation declarations.**
- [ ] **Step 3: Run the focused test and structural validator; verify missing skill content and metadata fail.**
- [ ] **Step 4: Write concise imperative workflows. Give quality workflow a delivery lifecycle reference, repository intake a bounded evidence checklist, and evidence gate a proof matrix. Regenerate `openai.yaml` from the final files.**
- [ ] **Step 5: Run `quick_validate.py` for each package and exercise each on a distinct representative task whose prompt omits expected answers. Record commands, outputs, observed limitations, and stable evidence honestly.**

### Task 12: Author complete beta skills with truthful limitations

**Files:**

- Create: `skills/bespoke-product-design/**`, `skills/bespoke-secure-change/**`, `skills/bespoke-motion-template-authoring/**`, `skills/bespoke-motion-render-qa/**`, `skills/bespoke-prompt-architect/**`, `docs/evidence/skill-exercises/beta-skills.md`
- Test: `tests/skills/beta-skills.test.ts`

**Interfaces:**

- Same package contract as Task 11, with `status: 'beta'` and limits that explain incomplete cross-provider evidence without making functionality aspirational.

- [ ] **Step 1: Initialise each folder with the approved tool and write a failing test rejecting placeholder phrases, empty mandatory sections, undeclared external writes, and non-beta metadata.**
- [ ] **Step 2: Run focused tests and the structural validator; verify the intentionally incomplete fixture fails.**
- [ ] **Step 3: Implement concise provider-neutral instructions and the necessary one-level reference per skill: product review rubric, secure boundary checklist, composition manifest contract, media QA criteria, and mission-spec template.**
- [ ] **Step 4: Generate each `openai.yaml`, validate all five folders, and run representative non-leaking exercises. Record result, constraints, and beta maturity evidence.**
- [ ] **Step 5: Self-review. Confirm none claims live provider compatibility or formal audit without a test record.**

### Task 13: Connect generated distribution assets to static routes

**Files:**

- Create: `apps/site/src/app/.well-known/skills/index.json/route.ts`, `apps/site/src/app/.well-known/skills/[slug]/SKILL.md/route.ts`, `apps/site/src/app/llms.txt/route.ts`, `apps/site/src/app/downloads/[slug]/[version]/route.ts`
- Modify: `scripts/catalog.mts`, `apps/site/next.config.ts`
- Test: `tests/distribution/routes.test.ts`, `apps/site/e2e/well-known.spec.ts`

**Interfaces:**

- Routes read generated immutable files only and set content types, cache policy, and content-disposition compatible with their surface.

- [ ] **Step 1: Write failing parity tests that compare every well-known index entry with a public page, direct file route, archive, version, and source hash.**
- [ ] **Step 2: Run `pnpm vitest run tests/distribution/routes.test.ts`; verify missing endpoints fail.**
- [ ] **Step 3: Add static-compatible route handlers and invoke generation before Next build. Use exact content types `application/json`, `text/markdown; charset=utf-8`, `text/plain; charset=utf-8`, and `application/zip`.**
- [ ] **Step 4: Run distribution and browser parity tests.**
- [ ] **Step 5: Self-review archive immutability, path traversal rejection, and direct content equality.**

### Task 14: Automate critical browser, accessibility, responsive, and visual journeys

**Files:**

- Create: `apps/site/e2e/{fixtures.ts,theme.spec.ts,skills-explorer.spec.ts,commands.spec.ts,mobile-navigation.spec.ts,skill-detail.spec.ts,well-known.spec.ts,accessibility.spec.ts,responsive.spec.ts,logo.spec.ts}`
- Modify: `playwright.config.ts`, `package.json`

**Interfaces:**

- Defines Chromium projects for light/dark and five viewport widths. Uses axe results that fail on serious/critical violations.

- [ ] **Step 1: Write tests for all nine required critical journeys before final implementation changes.**
- [ ] **Step 2: Run each new spec and verify the first failure names the absent route/control/behaviour.**
- [ ] **Step 3: Add deterministic fixtures, simulated clipboard failure, keyboard paths, screenshot capture, and document-title/landmark checks. Verify 320px scrollWidth equals clientWidth.**
- [ ] **Step 4: Run `pnpm test:e2e` and `pnpm test:a11y`.**
- [ ] **Step 5: Perform a keyboard-only manual pass for header, search, filters, command builder, drawer, and detail links; record actual results.**

### Task 15: Run visual, design-guideline, supply-chain, and release evidence review

**Files:**

- Create: `docs/evidence/release-evidence.md`, `docs/evidence/manual-inspection.md`, `docs/lighthouse-environment.md`, `SECURITY.md`, `CONTRIBUTING.md`, `LICENSE`
- Modify: `Bespoke_Agent_Skill_Blueprint.md` only to correct the stale current-remote field with an incremented patch version and decision-log entry if factual correction is accepted by the evidence review.

**Interfaces:**

- Produces an evidence-backed handoff source that names exact command, exit code, test count, browser, viewport, theme, known limits, and unverified deployment boundary.

- [ ] **Step 1: Fetch current Web Interface Guidelines, review all `apps/site/src/**/*.{tsx,css}` files, and write failing regressions for each actionable accessibility or interaction finding.**
- [ ] **Step 2: Diagnose each failure before making the smallest source fix, then run its focused regression test.**
- [ ] **Step 3: Run a clean dependency install and all quality gates: `format:check`, `lint`, `typecheck`, `test`, `test:catalog`, `test:skills`, `build`, `test:e2e`, `test:a11y`, `test:commands`, `lighthouse`, and `git diff --check`.**
- [ ] **Step 4: Inspect visual screenshots in both themes at 320, 375, 768, 1024, and 1440px. Inspect logo use, empty/loading/warning/error/copy states, reduced-motion state, external links, and generated endpoint parity.**
- [ ] **Step 5: Re-read the complete blueprint. Fill `release-evidence.md` only with fresh observed outcomes; list every unavailable or failed check. Do not deploy, publish, or mutate DNS.**

## Checkpoint Gates

1. **Foundation and contracts:** Tasks 1-6. Fresh tooling, catalogue, generation, command, logo, and theme tests. Ask: could an invalid skill, stale command, or raster artefact look legitimate?
2. **Shell and content architecture:** Tasks 7-8. Fresh primitive, route, and responsive shell tests. Ask: could light/dark, focus, or public copy create a false sense of completion?
3. **Catalogue experience:** Tasks 9-10. Fresh URL, keyboard, copy-success/failure, and detail tests. Ask: could the UI drift from generated source or claim a copied command that failed?
4. **Skills and distribution:** Tasks 11-13. Fresh structural, exercise, archive, and endpoint parity tests. Ask: could a package be skeletal, unverified, or different from its web description?
5. **Production evidence:** Tasks 14-15. Fresh full gates and visual/manual reports. Ask: could a passing local build hide a browser, accessibility, command, or deployment boundary?

## Plan Self-Review

- Spec coverage: every Section 25 criterion maps to one or more tasks and a concrete evidence source in the mapping table.
- Placeholder scan: the plan contains no deferred implementation markers; each task names files, API surfaces, tests, failure expectations, and review question.
- Interface consistency: `CatalogSkill`, `loadCatalog`, `generateCatalog`, and `buildSkillCommand` are defined before the UI and distribution tasks that consume them.
- Scope: external deployment, DNS, publication, and merge actions are deliberately absent because authority has not been granted.
