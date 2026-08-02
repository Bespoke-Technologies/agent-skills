export const BAS_SOURCE_URL = "https://agent-skills.bespoketech.com.ng";
export const BAS_AGENTS = ["*", "codex"] as const;

export type BasAgent = (typeof BAS_AGENTS)[number];
export type SkillCommandInput =
  | { action: "discover" }
  | { action: "use"; skill: string }
  | { action: "install"; skill: string; scope: "project" | "global"; agent: BasAgent };

function requireSkillIdentifier(skill: string): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill)) {
    throw new Error("skill must be a lowercase hyphen-case identifier");
  }
}

export function buildSkillCommand(input: SkillCommandInput): string {
  if (input.action === "discover") return `npx skills add ${BAS_SOURCE_URL} --list`;
  requireSkillIdentifier(input.skill);
  if (input.action === "use") return `npx skills use ${BAS_SOURCE_URL} --skill ${input.skill}`;
  const global = input.scope === "global" ? " --global" : "";
  return `npx skills add ${BAS_SOURCE_URL}${global} --agent '${input.agent}' --skill ${input.skill} --yes`;
}
