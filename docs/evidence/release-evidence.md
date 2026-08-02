# BAS Release Evidence

Date: 2026-08-02

## Outcome

The repository contains a pnpm workspace with an eight-skill, manifest-driven Agent Skills catalogue; static public skill distribution; URL-backed explorer state; accessible light and dark themes; a typed Skills CLI command builder; and documented governance. No deployment, package publication, domain, DNS, secret, or repository mutation was performed.

## Blueprint acceptance mapping

| Acceptance criterion                                        | Evidence                                                                                                                               |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Validated metadata is the source of public catalogue data   | `packages/catalog/src/load.ts`, generated catalogue, `test:catalog` (8 tests), and the 8-skill build.                                  |
| Invalid, duplicate, and missing metadata fail precisely     | `tests/catalog/validation.test.ts` (7 cases) and atomic generation regression.                                                         |
| Generation cannot publish partial outputs                   | `tests/catalog/generation.test.ts` preserves prior output after a staged failure.                                                      |
| Homepage, human routes, and responsive shell                | Production build generated 18 routes; responsive/order checks are in the 39-browser-test suite.                                        |
| URL-backed search and filters                               | `catalogue.spec.ts` restores `q`, `category`, `status`, and `compatibility`, writes updates, and resets to `/skills`.                  |
| Honest command construction and copy recovery               | 5 command unit tests; browser success/failure journey; isolated Skills CLI install/use fixture.                                        |
| Light default and persistent dark theme                     | First-visit/reload browser journey; pre-paint explicit-choice script.                                                                  |
| Logo, image dimensions, and focus contract                  | SVG assets and usage guide; header light/dark snapshots; `accessibility.spec.ts` checks intrinsic dimensions and focus in both themes. |
| Accessibility and mobile behaviour                          | 10 dedicated axe/focus/media tests in two themes; no overflow at 320/375/768/1024/1440.                                                |
| Machine and human catalogue parity                          | Browser journey compares every well-known entry to its public page and portable `SKILL.md`.                                            |
| Stable and beta skill truthfulness                          | Structural validation of 8 packages and the exercise records under `docs/evidence/skill-exercises/`.                                   |
| Clean-install, formatting, command, and Lighthouse evidence | Exact results below and `docs/lighthouse-environment.md`.                                                                              |

## Final clean-install evidence

An isolated temporary copy was created without `.git`, `node_modules`, `.next`, or earlier reports. `pnpm install --frozen-lockfile` restored 790 packages with the lockfile already up to date and completed with exit code 0.

| Command              | Exit | Fresh result                                                         |
| -------------------- | ---: | -------------------------------------------------------------------- |
| `pnpm format:check`  |    0 | Prettier clean.                                                      |
| `pnpm lint`          |    0 | No errors or warnings.                                               |
| `pnpm typecheck`     |    0 | Catalog and site pass.                                               |
| `pnpm test`          |    0 | 4 files, 14 tests.                                                   |
| `pnpm test:catalog`  |    0 | 2 files, 8 tests.                                                    |
| `pnpm test:skills`   |    0 | 8 packages validated.                                                |
| `pnpm build`         |    0 | 8 skills generated; 18 Next routes generated.                        |
| `pnpm test:e2e`      |    0 | 39 Chromium tests.                                                   |
| `pnpm test:a11y`     |    0 | 10 axe/focus/media tests.                                            |
| `pnpm test:commands` |    0 | 8 discovered; 1 isolated Codex install and 1 temporary use verified. |

The final-source clean sequence used the declared compatible host runtime Node 24.18.0. An earlier isolated clean run had a passing Lighthouse result (100/100/99 across the three routes); it is retained as scoped evidence in `docs/lighthouse-environment.md`, not as a substitute for a reproducible final-host performance run. A separately SHA-verified Node 22.23.1 run passed all non-Lighthouse gates but did not meet the local Lighthouse performance threshold.

After the final colour-contract and test-harness corrections, the shared source-worktree host produced three additional Lighthouse deviations (88 on `/`, 93 on `/skills`, and 90 on the detail page in separate runs). The clean-install passing record remains scoped evidence, but a reproducible quiet-host or preview audit is still required before claiming the performance target is fully closed.

## Self-review

Question: “How could this product appear correct while lying to a developer or agent?”

- Catalogue drift: avoided by generating the TypeScript catalogue, public JSON, well-known files, and archives from the same validated skill roots; browser parity covers every entry.
- Untested commands: avoided by sharing typed command construction with the UI and exercising the actual Skills CLI in an isolated fixture.
- Hidden missing files or partial generation: loader checks declared files and atomic-generation testing protects prior output.
- Theme and keyboard claims: light default, persisted dark state, both-theme axe, visible focus, mobile controls, and visual snapshots are covered.
- Copy claims: the success message waits for Clipboard resolution; rejection exposes manual recovery.
- Unsupported claims: no metrics, testimonials, certifications, provider proof, live deployment, or security-audit claim is made. Beta limitations remain visible in manifest data.

## Boundaries and not-done work

- Ready for a reviewed commit and deployment workflow; not deployed or publicly live.
- No DNS/domain mutation, package publication, repository push, pull request, or merge was authorized or performed.
- The local Node 22 Lighthouse performance threshold is not verified. The final shared source-worktree Lighthouse result is also variable; its clean functional, accessibility, command, and build gates are verified.
- Lighthouse is a local desktop synthetic audit, not production field data.
- A quiet CI runner or deployed preview Lighthouse audit is required to close the remaining performance-evidence gap.
- The blueprint's `Current remote` still names `Kingsley-A1/bespoke-technologies`; the checked repository remote is `Bespoke-Technologies/agent-skills`. The implementation is aligned with the blueprint's target remote, so this is a stale documentation field retained pending an approved blueprint version/decision-log update.
- Assistive-technology testing with human users and live external-link/deployment checks remain outside this local evidence set.
