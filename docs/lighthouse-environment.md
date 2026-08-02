# Lighthouse Environment

Date: 2026-08-02

`pnpm lighthouse` builds no application code. It starts the already-built production Next server at `127.0.0.1:4174`, launches a fresh headless Chromium browser for each route, and applies Lighthouse's desktop configuration to `/`, `/skills`, and `/skills/bespoke-quality-workflow`. It writes JSON reports and a summary to ignored `.lighthouseci/` output and fails any audited category below 95.

The final passing clean-install host run used:

- Windows 11 Home 64-bit, version 10.0.26200
- Node 24.18.0, pnpm 10.34.5, Next.js 16.2.12
- Playwright Chromium 151.0.7922.34 and Lighthouse 13.4.1
- `pnpm install --frozen-lockfile` in a temporary copy with no source-worktree `node_modules`, `.next`, `.git`, or earlier reports

Results: `/` 100/100/100/100; `/skills` 100/100/100/100; `/skills/bespoke-quality-workflow` 99/100/100/100 for performance/accessibility/best-practices/SEO.

Follow-up source-worktree repeats after the final semantic-token and test-harness corrections were not reproducible at the 95 performance threshold: the below-threshold route moved between `/` (88), `/skills` (93), and the detail page (90), while all other audited categories and routes in those runs scored 100. The shared Windows host had unrelated Chrome and development processes running. This is a documented local-environment deviation; it is not presented as a passing all-route performance result.

Node 22.23.1 was also downloaded from the official Node archive and SHA-256-checked against its published `SHASUMS256.txt`. Its clean install, format, lint, typecheck, tests, skills validation, build, browser suite, axe suite, and command suite passed. Its local Lighthouse runs did not meet the 95 performance threshold: `/` measured 79 then 94 and `/skills` measured 65 then 79, while the detail page was 100. Diagnostics show variable long main-thread tasks and cold dynamic-route response time on this shared local Windows host. This is recorded as an unverified Node 22 performance result, not a passing release gate.

These numbers are local desktop measurements, not field Core Web Vitals or a production deployment measurement. A quiet CI runner or deployed preview remains necessary to establish a reproducible final Lighthouse baseline.
