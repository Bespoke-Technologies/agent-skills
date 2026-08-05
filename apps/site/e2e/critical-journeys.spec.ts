import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";

test("first visit without a stored choice follows the OS colour scheme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("an explicit theme choice persists across reload and overrides the OS scheme", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Toggle colour theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  // The stored choice must win even when it contradicts the OS scheme.
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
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
  // The default must stay off the wildcard: --agent '*' creates one directory
  // per known agent in the visitor's project root.
  await expect(command).toHaveAttribute(
    "data-command",
    "npx skills add https://agent-skills.bespoketech.com.ng --agent 'claude-code' 'universal' --skill bespoke-quality-workflow --yes",
  );
  await page.getByLabel("Target agent").selectOption("universal");
  await expect(command).toHaveAttribute(
    "data-command",
    "npx skills add https://agent-skills.bespoketech.com.ng --agent 'universal' --skill bespoke-quality-workflow --yes",
  );
  await page.getByLabel("Installation scope").selectOption("global");
  await page.getByLabel("Target agent").selectOption("all");
  await expect(command).toHaveAttribute(
    "data-command",
    "npx skills add https://agent-skills.bespoketech.com.ng --global --agent '*' --skill bespoke-quality-workflow --yes",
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

const DISCOVERY_SCHEMA_V2 = "https://schemas.agentskills.io/discovery/0.2.0/schema.json";

// The CLI probes agent-skills first and falls back to skills; both must resolve.
for (const directory of ["agent-skills", "skills"]) {
  test(`/.well-known/${directory} serves an installable discovery index`, async ({ request }) => {
    const catalogue = await (await request.get("/catalog.json")).json();
    const response = await request.get(`/.well-known/${directory}/index.json`);
    expect(response.ok()).toBe(true);
    const index = await response.json();

    // Without this exact value the CLI reads the document as the legacy format
    // and rejects every entry, reporting "No well-known skills found".
    expect(index.$schema).toBe(DISCOVERY_SCHEMA_V2);
    expect(index.skills).toHaveLength(catalogue.skills.length);

    for (const skill of catalogue.skills) {
      const entry = index.skills.find(
        (candidate: { name: string }) => candidate.name === skill.slug,
      );
      expect(entry, `${skill.slug} must be published`).toBeTruthy();
      expect(entry.description).toBeTruthy();
      expect(entry.type).toBe("archive");
      expect(entry.digest).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect((await request.get(`/skills/${skill.slug}`)).ok()).toBe(true);

      const artifact = await request.get(entry.url);
      expect(artifact.ok(), `${entry.url} must resolve`).toBe(true);
      const bytes = await artifact.body();
      const digest = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
      // A stale digest makes the CLI discard the skill without an error.
      expect(digest, `${skill.slug} digest must match served bytes`).toBe(entry.digest);

      // The CLI rewrites a bare `/.well-known/<dir>/<name>` source onto SKILL.md.
      const manifest = await request.get(`/.well-known/${directory}/${skill.slug}/SKILL.md`);
      expect(manifest.ok()).toBe(true);
      expect(await manifest.text()).toContain(`name: ${skill.slug}`);
    }
  });
}
