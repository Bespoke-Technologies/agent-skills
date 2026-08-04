export const BAS_SOURCE_URL = "https://agent-skills.bespoketech.com.ng";
export const BAS_REPOSITORY_URL = "https://github.com/Bespoke-Technologies/agent-skills";
export const BAS_AGENTS = ["*", "codex"] as const;

export type BasAgent = (typeof BAS_AGENTS)[number];
export type SkillCommandInput =
  | { action: "browse" }
  | { action: "discover" }
  | { action: "discover-repository" }
  | { action: "install-all"; scope: "project" | "global" }
  | { action: "install-repository"; skill: string; scope: "project" | "global"; agent: BasAgent }
  | { action: "use"; skill: string }
  | { action: "install"; skill: string; scope: "project" | "global"; agent: BasAgent };

function requireSkillIdentifier(skill: string): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill)) {
    throw new Error("skill must be a lowercase hyphen-case identifier");
  }
}

export function buildSkillCommand(input: SkillCommandInput): string {
  /**
   * No flags at all: the CLI lists every published skill and opens its
   * "Select skills to install" picker, then asks for scope. Adding --skill or
   * --yes is what turns it into a silent single-skill install, so the shortest
   * form is also the most capable one.
   *
   * The protocol is required. A bare host is read as a GitHub repository
   * shorthand and fails with "repository does not exist".
   */
  if (input.action === "browse") return `npx skills add ${BAS_SOURCE_URL}`;
  if (input.action === "discover") return `npx skills add ${BAS_SOURCE_URL} --list`;
  if (input.action === "discover-repository") {
    return `npx skills add ${BAS_REPOSITORY_URL} --list`;
  }
  if (input.action === "install-all") {
    const global = input.scope === "global" ? " --global" : "";
    return `npx skills add ${BAS_SOURCE_URL}${global} --skill '*' --agent '*' --yes`;
  }

  requireSkillIdentifier(input.skill);
  if (input.action === "use") return `npx skills use ${BAS_SOURCE_URL} --skill ${input.skill}`;
  const global = input.scope === "global" ? " --global" : "";
  const source = input.action === "install-repository" ? BAS_REPOSITORY_URL : BAS_SOURCE_URL;
  return `npx skills add ${source}${global} --agent '${input.agent}' --skill ${input.skill} --yes`;
}
