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
        agent: "*" as const,
      },
      expected:
        "npx skills add https://agent-skills.bespoketech.com.ng --agent '*' --skill bespoke-quality-workflow --yes",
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
        agent: "*",
      }),
    ).toThrow("skill must be a lowercase hyphen-case identifier");
  });
});
