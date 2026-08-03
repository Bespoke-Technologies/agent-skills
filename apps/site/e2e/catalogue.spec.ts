import { catalogue } from "@bas/catalog/generated/catalog";
import { expect, test } from "@playwright/test";

test("catalogue filters are restored from and written to the URL", async ({ page }) => {
  await page.goto(
    "/skills?q=motion&category=motion&status=beta&compatibility=portable-agent-skills",
  );

  await expect(page.getByLabel("Search skills")).toHaveValue("motion");
  await expect(page.getByLabel("Filter by category")).toHaveValue("motion");
  await expect(page.getByLabel("Filter by maturity")).toHaveValue("beta");
  await expect(page.getByLabel("Filter by compatibility")).toHaveValue("portable-agent-skills");
  await expect(page.getByRole("status")).toContainText("2 skills visible");

  await page.getByLabel("Filter by category").selectOption("security");
  await expect(page).toHaveURL(/category=security/);
  await expect(page).toHaveURL(/q=motion/);

  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page).toHaveURL(/\/skills$/);
});

test("empty catalogue state explains the result and resets", async ({ page }) => {
  await page.goto("/skills?q=no-such-skill");

  await expect(page.getByRole("heading", { name: "No skills match these filters." })).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  // Derived from the catalogue so publishing a skill does not fail this test.
  await expect(page.getByRole("status")).toContainText(`${catalogue.skills.length} skills visible`);
});
