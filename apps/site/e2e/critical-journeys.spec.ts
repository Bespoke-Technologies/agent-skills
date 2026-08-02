import { expect, test } from "@playwright/test";

test("first visit is light and an explicit dark choice persists", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: "Toggle colour theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("keyboard user opens search and reaches a skill detail page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Search" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/skills#skill-search$/);
  await expect(page.getByLabel("Search skills")).toBeFocused();
  await page.keyboard.type("repository intake");
  await page.keyboard.press("Tab");
  await page.getByRole("link", { name: "Bespoke repository intake" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Bespoke repository intake" })).toBeVisible();
});

test("command options and copy feedback are deterministic", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/skills/bespoke-quality-workflow");

  const command = page.getByLabel("Generated command");
  await expect(command).toHaveAttribute(
    "data-command",
    "npx skills add https://agent-skills.bespoketech.com.ng --agent '*' --skill bespoke-quality-workflow --yes",
  );
  await page.getByLabel("Installation scope").selectOption("global");
  await page.getByLabel("Target agent").selectOption("codex");
  await expect(command).toHaveAttribute(
    "data-command",
    "npx skills add https://agent-skills.bespoketech.com.ng --global --agent 'codex' --skill bespoke-quality-workflow --yes",
  );
  await page.getByRole("button", { name: "Copy command" }).click();
  await expect(page.getByRole("status", { name: "Copy feedback" })).toHaveText("Command copied.");

  await page.getByLabel("Command mode").selectOption("use");
  await expect(command).toHaveAttribute(
    "data-command",
    "npx skills use https://agent-skills.bespoketech.com.ng --skill bespoke-quality-workflow",
  );
});

test("clipboard failure gives a truthful recovery path", async ({ page }) => {
  await page.goto("/skills/bespoke-quality-workflow");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
  });
  await page.getByRole("button", { name: "Copy command" }).click();
  await expect(page.getByRole("alert", { name: "Copy feedback" })).toContainText(
    "Select the command text and copy it manually.",
  );
});

test("mobile navigation retains skills, search, theme, and documentation", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");

  await expect(page.getByRole("link", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Toggle colour theme" })).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNav.getByRole("link", { name: "Skills", exact: true })).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Docs", exact: true })).toBeVisible();
});

test("stable skill exposes source, version, permissions, evidence, and command", async ({
  page,
}) => {
  await page.goto("/skills/bespoke-quality-workflow");
  await expect(page.getByText("v0.1.1", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Source" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Permissions & network" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Verification evidence" })).toBeVisible();
  await expect(page.getByLabel("Generated command")).toBeVisible();
});

test("well-known entries match every public skill page and portable file", async ({ request }) => {
  const catalogue = await (await request.get("/catalog.json")).json();
  const index = await (await request.get("/.well-known/skills/index.json")).json();
  expect(index.skills).toHaveLength(catalogue.skills.length);

  for (const skill of catalogue.skills) {
    const entry = index.skills.find((candidate: { name: string }) => candidate.name === skill.slug);
    expect(entry).toBeTruthy();
    expect((await request.get(`/skills/${skill.slug}`)).ok()).toBe(true);
    const source = await request.get(entry.url);
    expect(source.ok()).toBe(true);
    expect(await source.text()).toContain(`name: ${skill.slug}`);
  }
});
