import { buildSkillCommand } from "@bas/catalog/commands";
import { catalogue } from "@bas/catalog/generated/catalog";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CopyButton } from "@/components/copy-button";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Install & use Agent Skills",
  description:
    "Install, inspect, update, and contribute provider-neutral Agent Skills packages with the open Skills CLI.",
  path: "/docs",
});

const installMethods = [
  {
    id: "method-domain",
    title: "From this domain",
    body: "Resolves the published discovery index and installs verified archives. Use this unless you need an unreleased change.",
    commands: [
      {
        label: "Browse and pick (recommended)",
        command: buildSkillCommand({ action: "browse" }),
      },
      { label: "List everything available", command: buildSkillCommand({ action: "discover" }) },
      {
        label: "Install one skill into this project",
        command: buildSkillCommand({
          action: "install",
          skill: "bespoke-quality-workflow",
          scope: "project",
        }),
      },
      {
        label: "Install one skill for a portable agent only",
        command: buildSkillCommand({
          action: "install",
          skill: "bespoke-quality-workflow",
          scope: "project",
          agent: "universal",
        }),
      },
      {
        label: "Install one skill globally",
        command: buildSkillCommand({
          action: "install",
          skill: "bespoke-evidence-gate",
          scope: "global",
        }),
      },
      {
        label: "Install the whole catalogue",
        command: buildSkillCommand({ action: "install-all", scope: "project" }),
      },
      {
        label: "Remove every installed skill from this project",
        command: buildSkillCommand({ action: "uninstall", scope: "project" }),
      },
    ],
  },
  {
    id: "method-github",
    title: "From the GitHub repository",
    body: "Clones the repository and reads the packages under skills/. Use this to install a change that has not been published yet.",
    commands: [
      {
        label: "List skills in the repository",
        command: buildSkillCommand({ action: "discover-repository" }),
      },
      {
        label: "Install one skill from the repository",
        command: buildSkillCommand({
          action: "install-repository",
          skill: "bespoke-quality-workflow",
          scope: "project",
        }),
      },
    ],
  },
  {
    id: "method-temporary",
    title: "Without installing",
    body: "Prints the skill instructions for a single request. Nothing is written to disk.",
    commands: [
      {
        label: "Load instructions for one request",
        command: buildSkillCommand({ action: "use", skill: "bespoke-quality-workflow" }),
      },
    ],
  },
];

const troubleshooting = [
  {
    symptom: "Installing filled my project root with 50+ dot-directories",
    cause:
      "--agent '*' means every agent the CLI knows, not every agent you have. 19 of its 75 agents share the portable .agents/skills directory; the other 56 each own a private one, so the flag asks for 57 directories. Installing from a git or local source quietly skips agents whose directory is not already in the project, but installing from a well-known discovery endpoint — which is how this domain serves skills — has no such guard and creates all of them.",
    fix: "Name the agents you run instead: --agent 'claude-code' 'universal' covers Claude Code plus every portable client. To clean up an affected project, run npx skills remove --all, then delete the leftover empty <agent>/skills directories; removal empties them but does not delete the shells. Note that npx skills remove --agent '*' does not work — '*' is rejected before the wildcard is expanded, so --all is the only wildcard removal.",
  },
  {
    symptom: "No well-known skills found; trying direct download…",
    cause:
      "The CLI could not parse a discovery index at /.well-known/agent-skills/index.json or /.well-known/skills/index.json, so it fell back to downloading the URL directly.",
    fix: "Confirm the index resolves and declares the v0.2.0 discovery schema. If you are pointing at your own host, publish the schema field — an index without it is read as the legacy format and rejected when entries omit description and files.",
  },
  {
    symptom: "Downloaded URL is not a valid SKILL.md file or supported archive",
    cause:
      "This is the fallback failing, not the real error. The CLI downloaded the page at the URL, received the HTML site, and could not read it as a skill.",
    fix: "Treat the discovery step above as the actual fault. Re-run with the index URL directly to see whether it parses.",
  },
  {
    symptom: "A skill is listed but silently never installs",
    cause:
      "The CLI recomputes the sha256 digest of each downloaded archive and discards the skill when it does not match the digest in the index.",
    fix: "Re-run the command; if it persists the published index is stale against its artefacts and needs regenerating.",
  },
  {
    symptom: "The whole catalogue installs when you wanted one skill",
    cause:
      "A per-skill URL still resolves the full index. Selection is done with a flag, not with the URL path.",
    fix: "Pass --skill <name> to choose one skill, or --skill '*' to take all of them.",
  },
  {
    symptom: "Failed to install: Eve / PromptScript does not support global skill installation",
    cause:
      "Not a failure of the skill or this catalogue. Eve and PromptScript are the only 2 of the CLI's 57 known agents with no user-level skills directory — they are project-scoped by design — so combining --global with them is a request that cannot be satisfied. The skill still installed everywhere else; check the 'Installed' summary above the error.",
    fix: "Ignore it, or avoid targeting them: pass --agent with the agents you actually use instead of --agent '*'. Installing at project scope instead of --global also avoids it entirely.",
  },
  {
    symptom: "An --agent style flag seems to be ignored",
    cause:
      "The only agent flag is --agent (-a). An unrecognised flag such as --claude is silently discarded, and the CLI then falls back to installing into every detected agent.",
    fix: "Use --agent <name>, for example --agent claude-code. The flag also takes a space-separated list, so --agent 'claude-code' 'universal' is one flag with two targets.",
  },
  {
    symptom: "--yes installed to agents I have never used",
    cause:
      "When no agent directory is detected on the machine, --yes has no selection to confirm and falls back to every known agent. Environments where agent state lives outside the home directory — fresh containers, CI runners, some desktop app installs — hit this reliably.",
    fix: "Always pair --yes with an explicit --agent. The combination is only unsafe when the agent list is left for the CLI to guess.",
  },
];

const installLocations = [
  {
    directory: ".agents/skills",
    agents:
      "Amp, Antigravity, Cline, Codex, Cursor, Deep Agents, Dexto, Firebender, Gemini CLI, GitHub Copilot, Kimi Code CLI, Loaf, OpenCode, Replit, Warp, Zed",
    note: "The portable location. One copy of the skill lives here and this is the only directory that ever holds real files.",
  },
  {
    directory: ".claude/skills",
    agents: "Claude Code",
    note: "Symlinked to the copy in .agents/skills. On Windows the link is a directory junction, and if the link cannot be created the CLI writes a full copy instead.",
  },
  {
    directory: "<agent>/skills",
    agents: "Each of the 56 agents that do not read .agents/skills",
    note: "Only created when you name that agent, or when you pass --agent '*'. Every one is a symlink back to .agents/skills, so the content is not duplicated — but the directory is real and it will show up in your file explorer and your diffs.",
  },
];

const faqs = [
  {
    question: "Do I need an account, API key, or database?",
    answer:
      "No. The catalogue is static files served over HTTPS, and the CLI is the open-source skills package. Nothing here authenticates you.",
  },
  {
    question: "Which agents can run these skills?",
    answer:
      "Any client that reads the portable Agent Skills package format. Most of them read the shared .agents/skills directory, which --agent 'universal' targets; agents with their own directory, such as Claude Code, need naming. Reserve --agent '*' for the rare case where you genuinely want all 75.",
  },
  {
    question: "Why does one install create more than one directory?",
    answer:
      "Because agents disagree about where skills live. The CLI writes the real files once into .agents/skills and symlinks each named agent's own directory at it, so a second directory is a link rather than a second copy. The count follows --agent exactly.",
  },
  {
    question: "What is the difference between project and global installation?",
    answer:
      "Project installation writes into the current repository, so the skill travels with the codebase. Global installation writes to user-level agent directories and applies everywhere.",
  },
  {
    question: "How do I verify a skill before running it?",
    answer:
      "Every catalogue entry links its full SKILL.md source, declared permissions, network access, security-review status, and stated limitations. Skills run with full agent permissions, so read the source first.",
  },
  {
    question: "How are updates released?",
    answer:
      "Each package is versioned and its archive is immutable once published: a changed package must ship under a new version rather than replacing an existing one.",
  },
];

export default function DocsPage() {
  const indexUrl = "https://agent-skills.bespoketech.com.ng/.well-known/agent-skills/index.json";

  return (
    <section className="shell section page-intro docs-page">
      <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Docs" }]} />
      <p className="overline">Documentation</p>
      <h1>Install, inspect, and contribute.</h1>
      <p className="section-lede muted">
        BAS uses the open Skills CLI. No BAS wrapper, account, or production database is required.
        The catalogue currently publishes {catalogue.skills.length} skills.
      </p>

      <section className="docs-section" aria-labelledby="requirements-title">
        <h2 id="requirements-title">Before you start</h2>
        <ul className="docs-list">
          <li>Node.js 20 or newer, so that npx can fetch the CLI.</li>
          <li>
            Network access to this domain, or to github.com if you install from the repository.
          </li>
          <li>
            A writable project directory for project scope, or user-level agent directories for
            global scope.
          </li>
        </ul>
      </section>

      {installMethods.map((method) => (
        <section className="docs-section" id={method.id} key={method.id}>
          <h2>{method.title}</h2>
          <p className="muted">{method.body}</p>
          <div className="docs-commands">
            {method.commands.map(({ label, command }) => (
              <article key={label}>
                <h3>{label}</h3>
                <code className="command" tabIndex={0}>
                  {command}
                </code>
                <CopyButton value={command} />
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="docs-section" id="install-locations">
        <h2>Where the files land</h2>
        <p className="muted">
          The CLI writes one copy of a skill and links every other agent to it. Which directories
          appear in your project is decided entirely by <code>--agent</code>, so choose it
          deliberately: <code>--agent &apos;*&apos;</code> is 75 agents, not the ones you have.
        </p>
        <dl className="metadata-list">
          {installLocations.map((location) => (
            <div key={location.directory}>
              <dt>
                <code>{location.directory}</code>
              </dt>
              <dd>
                {location.agents}. {location.note}
              </dd>
            </div>
          ))}
        </dl>
        <p className="muted">
          Global installs follow the same rule against user-level directories instead of the
          project.
        </p>
      </section>

      <section className="docs-section" id="troubleshooting">
        <h2>Troubleshooting</h2>
        <p className="muted">
          Installation problems almost always surface as two stacked messages. The second one is the
          fallback, not the cause.
        </p>
        <div className="docs-faq">
          {troubleshooting.map((item) => (
            <details key={item.symptom}>
              <summary>{item.symptom}</summary>
              <p>
                <strong>Why it happens.</strong> {item.cause}
              </p>
              <p>
                <strong>What to do.</strong> {item.fix}
              </p>
            </details>
          ))}
        </div>
        <p className="muted">
          To inspect discovery yourself, open{" "}
          <a href="/.well-known/agent-skills/index.json">
            <code>/.well-known/agent-skills/index.json</code>
          </a>
          . It must return JSON whose <code>$schema</code> is the v0.2.0 discovery schema.
        </p>
        <code className="command" tabIndex={0}>
          {`curl -sS ${indexUrl}`}
        </code>
        <CopyButton value={`curl -sS ${indexUrl}`} />
      </section>

      <section className="docs-section" id="compatibility">
        <h2>Compatibility</h2>
        <p>
          BAS packages follow the portable Agent Skills format and are published through the
          standard well-known discovery endpoints, so any conforming client can resolve them. The
          public builder exercises the current open Skills CLI with portable, Claude Code, and
          all-agent targets; no wider provider execution claim is made.
        </p>
        <dl className="metadata-list">
          <div>
            <dt>Package format</dt>
            <dd>Portable Agent Skills (SKILL.md with YAML frontmatter)</dd>
          </div>
          <div>
            <dt>Discovery</dt>
            <dd>
              <code>/.well-known/agent-skills/</code> and <code>/.well-known/skills/</code>
            </dd>
          </div>
          <div>
            <dt>Artefacts</dt>
            <dd>Versioned zip archives, integrity-checked with sha256</dd>
          </div>
          <div>
            <dt>Installer</dt>
            <dd>
              Open-source <code>skills</code> CLI
            </dd>
          </div>
        </dl>
      </section>

      <section className="docs-section" id="faq">
        <h2>Frequently asked questions</h2>
        <div className="docs-faq">
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="docs-section" id="contributing">
        <h2>Contributing</h2>
        <p>
          Add a complete portable skill under <code>skills/</code>, generate its provider metadata,
          declare its public catalogue metadata, and run every repository validator. A valid skill
          appears on the site without editing a website component.
        </p>
        <p>
          <Link href="/contribute">Read the full contribution rules</Link>, or go straight to the{" "}
          <a href="https://github.com/Bespoke-Technologies/agent-skills/blob/main/CONTRIBUTING.md">
            repository contribution guide
          </a>
          .
        </p>
      </section>
    </section>
  );
}
