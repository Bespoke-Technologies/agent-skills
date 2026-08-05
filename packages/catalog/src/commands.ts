export const BAS_SOURCE_URL = "https://agent-skills.bespoketech.com.ng";
export const BAS_REPOSITORY_URL = "https://github.com/Bespoke-Technologies/agent-skills";

/**
 * Agent targets we are willing to publish as a copy-paste command.
 *
 * The Skills CLI knows 75 agents. 19 of them share one directory,
 * `.agents/skills`, which is the portable Agent Skills location; the other 56
 * each own a private dot-directory (`.claude/skills`, `.roo/skills`,
 * `.kilocode/skills`, and so on). `--agent '*'` therefore means "materialise
 * 57 directories in this project", and when the source is a well-known
 * discovery endpoint the CLI does not skip agents that are absent from the
 * machine — it creates a directory for every one of them. That is why '*' is
 * offered last here and is never a default.
 *
 * `universal` alone writes `.agents/skills` and nothing else, which is what
 * Codex, Cursor, GitHub Copilot, Gemini CLI, Cline, Amp, OpenCode, Zed, Warp,
 * and Replit all read. Claude Code is the one common agent that reads its own
 * directory, so the recommended target pairs the two.
 */
export const BAS_AGENTS = ["universal", "claude-code", "codex", "cursor", "*"] as const;

export type BasAgent = (typeof BAS_AGENTS)[number];

/**
 * What we hand people when they have not told us which agent they run: the
 * portable directory plus Claude Code. Two directories, both of which an agent
 * actually reads.
 */
export const BAS_DEFAULT_AGENTS: readonly BasAgent[] = ["claude-code", "universal"];

/** The only directory the CLI treats as shared across agents. */
export const BAS_CANONICAL_SKILLS_DIR = ".agents/skills";

export type SkillCommandInput =
  | { action: "browse" }
  | { action: "discover" }
  | { action: "discover-repository" }
  | { action: "install-all"; scope: "project" | "global"; agent?: BasAgent | readonly BasAgent[] }
  | {
      action: "install-repository";
      skill: string;
      scope: "project" | "global";
      agent?: BasAgent | readonly BasAgent[];
    }
  | { action: "use"; skill: string }
  | {
      action: "install";
      skill: string;
      scope: "project" | "global";
      agent?: BasAgent | readonly BasAgent[];
    }
  | { action: "uninstall"; scope: "project" | "global" };

function requireSkillIdentifier(skill: string): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill)) {
    throw new Error("skill must be a lowercase hyphen-case identifier");
  }
}

function formatAgents(agent: BasAgent | readonly BasAgent[] | undefined): string {
  const requested =
    agent === undefined ? BAS_DEFAULT_AGENTS : Array.isArray(agent) ? agent : [agent];
  const agents = requested as readonly BasAgent[];
  if (agents.length === 0) throw new Error("agent must name at least one target");
  for (const candidate of agents) {
    if (!BAS_AGENTS.includes(candidate)) throw new Error(`unsupported agent target: ${candidate}`);
  }
  if (agents.includes("*") && agents.length > 1) {
    throw new Error("agent '*' already covers every agent and cannot be combined");
  }
  /**
   * --agent consumes every following token that does not start with a dash, so
   * a space-separated list is one flag. Each value is quoted because '*' is a
   * shell glob.
   */
  return agents.map((candidate) => `'${candidate}'`).join(" ");
}

export function buildSkillCommand(input: SkillCommandInput): string {
  /**
   * No flags at all: the CLI lists every published skill and opens its
   * "Select skills to install" picker, then asks which agents to write to and
   * at which scope. Adding --skill or --yes is what turns it into a silent
   * install, so the shortest form is also the safest one.
   *
   * The protocol is required. A bare host is read as a GitHub repository
   * shorthand and fails with "repository does not exist".
   */
  if (input.action === "browse") return `npx skills add ${BAS_SOURCE_URL}`;
  if (input.action === "discover") return `npx skills add ${BAS_SOURCE_URL} --list`;
  if (input.action === "discover-repository") {
    return `npx skills add ${BAS_REPOSITORY_URL} --list`;
  }
  /**
   * remove rejects --agent '*' (the value is validated before the wildcard is
   * expanded), so the --all shorthand is the only wildcard removal that works.
   */
  if (input.action === "uninstall") {
    const global = input.scope === "global" ? " --global" : "";
    return `npx skills remove${global} --all`;
  }
  if (input.action === "install-all") {
    const global = input.scope === "global" ? " --global" : "";
    return `npx skills add ${BAS_SOURCE_URL}${global} --skill '*' --agent ${formatAgents(input.agent)} --yes`;
  }

  requireSkillIdentifier(input.skill);
  if (input.action === "use") return `npx skills use ${BAS_SOURCE_URL} --skill ${input.skill}`;
  const global = input.scope === "global" ? " --global" : "";
  const source = input.action === "install-repository" ? BAS_REPOSITORY_URL : BAS_SOURCE_URL;
  return `npx skills add ${source}${global} --agent ${formatAgents(input.agent)} --skill ${input.skill} --yes`;
}
