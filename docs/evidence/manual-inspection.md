# Browser and Interface Inspection

Date: 2026-08-02

## Visual regression and responsive review

The homepage screenshots below were regenerated after the final layout changes and compared without update mode in Chromium 151.0.7922.34. Every comparison passed.

| CSS viewport | Light                                | Dark                                | Observed result                                                                       |
| ------------ | ------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------- |
| 320px        | `home-320-light-chromium-win32.png`  | `home-320-dark-chromium-win32.png`  | Compact header, one-column cards, visible filters disclosure, no horizontal overflow. |
| 375px        | `home-375-light-chromium-win32.png`  | `home-375-dark-chromium-win32.png`  | Mobile hierarchy, command card, and footer remain legible.                            |
| 768px        | `home-768-light-chromium-win32.png`  | `home-768-dark-chromium-win32.png`  | Two-column catalogue and workflow retain clear spacing.                               |
| 1024px       | `home-1024-light-chromium-win32.png` | `home-1024-dark-chromium-win32.png` | Desktop navigation and three-column catalogue fit without crowding.                   |
| 1440px       | `home-1440-light-chromium-win32.png` | `home-1440-dark-chromium-win32.png` | Editorial split, cards, workflow, and open-source section remain balanced.            |

The files live in `apps/site/e2e/visual.spec.ts-snapshots/`. Header snapshots also cover the light and dark logo variants. Responsive browser checks measured `scrollWidth <= clientWidth` for `/`, `/skills`, and a representative detail page at all five widths; a separate 375px check scrolled a deferred section into view to verify that its performance hint does not hide content.

## Keyboard, themes, states, and media

- First visit was light; an explicit dark choice persisted through reload.
- A keyboard path used Search, focused the catalogue input, searched, and opened a detail page. The mobile filter disclosure is keyboard-operable.
- The visible focus contract is `:focus-visible` with a 3px BAS-blue outline, offset, and tokenized shadow. It was checked in both themes.
- The command builder was inspected for install/use, scope, agent, and shell options. Successful copy announces success only after the Clipboard API resolves; a simulated rejection presents a selectable-command recovery path.
- Empty search explains the result and resets all URL state. Security/maturity labels expose real manifest state; no loading state is invented for the immediate local filter.
- Header logo assets use Next Image with explicit `360 × 120` intrinsic dimensions. The compact CSS presentation is `108 × 36`; the full SVG safe-area and minimum-size contract is documented in `assets/brand/BAS_LOGO_USAGE.md`.

## Accessibility and interface-guideline review

The final dedicated axe run covered `/`, `/skills`, `/skills/bespoke-quality-workflow`, and `/docs` in light and dark modes: 10/10 passed with no detected violations. The review fixed three actionable issues discovered during the pass: low-contrast dark-state text, a missing results heading/scrollable source treatment, and an incomplete focus/media contract. It also replaced raw header image elements with Next Image and corrected the Vitest project configuration so unit discovery excludes Playwright specs.

Automated axe and keyboard checks are useful evidence, not a substitute for assistive-technology testing with human users.
