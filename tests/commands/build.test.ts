import { describe, expect, it } from "vitest";
import { buildSkillCommand } from "../../packages/catalog/src/index.js";

describe("buildSkillCommand", () => {
  it.each([
    {
      input: { action: "discover" as const },
      expected: "npx skills add https://agent-skills.bespoketech.com.ng --list",
    },
    {
      input: {
        action: "install" as const,
        skill: "bespoke-quality-workflow",
        scope: "project" as const,
      },
      expected:
        "npx skills add https://agent-skills.bespoketech.com.ng --agent 'claude-code' 'universal' --skill bespoke-quality-workflow --yes",
    },
    {
      input: {
        action: "install" as const,
        skill: "bespoke-quality-workflow",
        scope: "project" as const,
        agent: "universal" as const,
      },
      expected:
        "npx skills add https://agent-skills.bespoketech.com.ng --agent 'universal' --skill bespoke-quality-workflow --yes",
    },
    {
      input: {
        action: "install" as const,
        skill: "bespoke-quality-workflow",
        scope: "global" as const,
        agent: "codex" as const,
      },
      expected:
        "npx skills add https://agent-skills.bespoketech.com.ng --global --agent 'codex' --skill bespoke-quality-workflow --yes",
    },
    {
      input: { action: "install-all" as const, scope: "project" as const },
      expected:
        "npx skills add https://agent-skills.bespoketech.com.ng --skill '*' --agent 'claude-code' 'universal' --yes",
    },
    {
      input: { action: "uninstall" as const, scope: "project" as const },
      expected: "npx skills remove --all",
    },
    {
      input: { action: "use" as const, skill: "bespoke-quality-workflow" },
      expected:
        "npx skills use https://agent-skills.bespoketech.com.ng --skill bespoke-quality-workflow",
    },
  ])("builds the hand-checked $input.action contract", ({ input, expected }) => {
    expect(buildSkillCommand(input)).toBe(expected);
  });

  it("rejects an unsafe skill identifier", () => {
    expect(() =>
      buildSkillCommand({
        action: "install",
        skill: "valid --yes",
        scope: "project",
      }),
    ).toThrow("skill must be a lowercase hyphen-case identifier");
  });

  /**
   * The default must never be the wildcard: from a well-known endpoint it
   * creates one directory per known agent in the user's project root.
   */
  it("never targets every agent unless the caller asks for it", () => {
    for (const scope of ["project", "global"] as const) {
      for (const action of ["install", "install-repository"] as const) {
        expect(
          buildSkillCommand({ action, skill: "bespoke-quality-workflow", scope }),
        ).not.toContain("'*'");
      }
      expect(buildSkillCommand({ action: "install-all", scope })).not.toContain("--agent '*'");
    }
    expect(buildSkillCommand({ action: "browse" })).not.toContain("--agent");
  });

  it("emits one --agent flag for a multi-agent target", () => {
    expect(
      buildSkillCommand({
        action: "install",
        skill: "bespoke-quality-workflow",
        scope: "project",
        agent: ["claude-code", "universal"],
      }),
    ).toContain("--agent 'claude-code' 'universal' --skill");
  });

  it("rejects a wildcard combined with a named agent", () => {
    expect(() =>
      buildSkillCommand({
        action: "install",
        skill: "bespoke-quality-workflow",
        scope: "project",
        agent: ["*", "claude-code"],
      }),
    ).toThrow("cannot be combined");
  });

  it("rejects an agent the CLI does not define", () => {
    expect(() =>
      buildSkillCommand({
        action: "install",
        skill: "bespoke-quality-workflow",
        scope: "project",
        agent: ["claude" as never],
      }),
    ).toThrow("unsupported agent target");
  });
});
