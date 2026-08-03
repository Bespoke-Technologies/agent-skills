import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Full-document axe scans can exceed Playwright's default while a fresh Next server
// is loading route modules on a contended CI or local host. This extends time only;
// it does not weaken the zero-violation assertion.
test.setTimeout(60_000);

const routes = ["/", "/skills", "/skills/bespoke-quality-workflow", "/docs", "/contribute"];

for (const theme of ["light", "dark"] as const) {
  for (const route of routes) {
    test(`${route} has no detectable accessibility violations in ${theme} mode`, async ({
      page,
    }) => {
      await page.addInitScript(
        (selectedTheme) => localStorage.setItem("bas-theme", selectedTheme),
        theme,
      );
      await page.goto(route);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test("keyboard focus is deliberate and visible in both themes", async ({ page }) => {
  await page.goto("/");
  for (const theme of ["light", "dark"] as const) {
    await page.evaluate((selectedTheme) => {
      localStorage.setItem("bas-theme", selectedTheme);
    }, theme);
    await page.goto("/");
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus-visible");
    await expect(focused).toHaveAttribute("href", "#main");
    const outline = await focused.evaluate((element) => getComputedStyle(element).outlineStyle);
    expect(outline).not.toBe("none");
  }
});

test("production logo images reserve layout space", async ({ page }) => {
  await page.goto("/");
  for (const image of await page.locator("header img").all()) {
    await expect(image).toHaveAttribute("width", /\d+/);
    await expect(image).toHaveAttribute("height", /\d+/);
  }
});
