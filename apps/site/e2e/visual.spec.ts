import { expect, test } from "@playwright/test";

for (const theme of ["light", "dark"] as const) {
  test(`header logo remains legible in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(
      (selectedTheme) => localStorage.setItem("bas-theme", selectedTheme),
      theme,
    );
    await page.goto("/");
    await expect(page.locator("header")).toHaveScreenshot(`header-${theme}.png`, {
      animations: "disabled",
    });
  });
}

for (const theme of ["light", "dark"] as const) {
  for (const viewport of [
    { width: 320, height: 720 },
    { width: 375, height: 812 },
    { width: 768, height: 900 },
    { width: 1024, height: 900 },
    { width: 1440, height: 1000 },
  ]) {
    test(`homepage visual contract at ${viewport.width}px in ${theme} mode`, async ({ page }) => {
      await page.addInitScript(
        (selectedTheme) => localStorage.setItem("bas-theme", selectedTheme),
        theme,
      );
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/");
      await page.addStyleTag({
        content:
          ".section, .skill, .detail-content > section, .command-builder { content-visibility: visible !important; }",
      });
      await expect(page).toHaveScreenshot(`home-${viewport.width}-${theme}.png`, {
        animations: "disabled",
        fullPage: true,
      });
    });
  }
}
