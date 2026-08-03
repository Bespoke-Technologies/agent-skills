import { expect, test } from "@playwright/test";

const widths = [320, 375, 768, 1024, 1440];
const routes = ["/", "/skills", "/skills/bespoke-quality-workflow", "/contribute"];

for (const width of widths) {
  test(`${width}px layouts do not create horizontal page overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const dimensions = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(dimensions.scrollWidth, `${route} at ${width}px`).toBeLessThanOrEqual(
        dimensions.clientWidth,
      );
    }
  });
}

test("homepage preserves the approved section order", async ({ page }) => {
  await page.goto("/");
  const sections = await page.locator("main > section").allTextContents();
  expect(sections).toHaveLength(7);
  expect(sections[0]).toContain(
    "Reliable Agentic Skills for Disciplined, Consistent, Production-grade Workflows.",
  );
  expect(sections[1]).toContain("Open Agent Skills format");
  expect(sections[2]).toContain("Featured skills");
  expect(sections[3]).toContain("One delivery lifecycle");
  expect(sections[4]).toContain("Quality is a product contract.");
  expect(sections[5]).toContain("How it works");
  expect(sections[6]).toContain("Open source, inspectable by default.");
});

test("mobile filters use a compact keyboard and touch disclosure", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/skills");
  await expect(page.getByLabel("Search skills")).toBeVisible();
  await expect(page.getByLabel("Filter by category")).toBeHidden();
  await page.getByRole("button", { name: "Filters" }).click();
  await expect(page.getByLabel("Filter by category")).toBeVisible();
  await page.getByLabel("Filter by category").selectOption("security");
  await expect(page).toHaveURL(/category=security/);
});

test("deferred mobile sections render when scrolled into view", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const finalHeading = page.getByRole("heading", {
    name: "Open source, inspectable by default.",
  });
  await finalHeading.scrollIntoViewIfNeeded();
  await expect(finalHeading).toBeVisible();
});
