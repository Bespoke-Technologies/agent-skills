import { buildSkillCommand } from "@bas/catalog/commands";
import type { Metadata } from "next";
import { CopyButton } from "@/components/copy-button";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Install & use Agent Skills",
  description:
    "Install, inspect, update, and contribute provider-neutral Agent Skills packages with the open Skills CLI.",
  path: "/docs",
});

const commands = [
  { label: "Discover skills", command: buildSkillCommand({ action: "discover" }) },
  {
    label: "Install into this project",
    command: buildSkillCommand({
      action: "install",
      skill: "bespoke-quality-workflow",
      scope: "project",
      agent: "*",
    }),
  },
  {
    label: "Install globally",
    command: buildSkillCommand({
      action: "install",
      skill: "bespoke-quality-workflow",
      scope: "global",
      agent: "*",
    }),
  },
  {
    label: "Use temporarily",
    command: buildSkillCommand({ action: "use", skill: "bespoke-quality-workflow" }),
  },
];

export default function DocsPage() {
  return (
    <section className="shell section page-intro docs-page">
      <p className="overline">Documentation</p>
      <h1>Install, inspect, and contribute.</h1>
      <p className="section-lede muted">
        BAS uses the open Skills CLI. No BAS wrapper, account, or production database is required.
      </p>

      <section className="docs-section" aria-labelledby="commands-title">
        <h2 id="commands-title">Commands</h2>
        <div className="docs-commands">
          {commands.map(({ label, command }) => (
            <article key={label}>
              <h3>{label}</h3>
              <code className="command" tabIndex={0}>
                {command}
              </code>
              <CopyButton value={command} />
            </article>
          ))}
        </div>
        <p className="muted">
          Project installation writes inside the current repository. Global installation writes to
          user-level skill locations. Temporary use loads instructions without installing files.
        </p>
      </section>

      <section className="docs-section" id="compatibility">
        <h2>Compatibility</h2>
        <p>
          BAS packages follow the portable Agent Skills format. The public builder exercises the
          current open Skills CLI with all-agent and Codex targets; no wider provider execution
          claim is made.
        </p>
      </section>

      <section className="docs-section" id="contributing">
        <h2>Contributing</h2>
        <p>
          Add a complete portable skill under <code>skills/</code>, generate its provider metadata,
          declare its public catalogue metadata, and run every repository validator. A valid skill
          appears on the site without editing a website component.
        </p>
        <a href="https://github.com/Bespoke-Technologies/agent-skills/blob/main/CONTRIBUTING.md">
          Read the repository contribution guide
        </a>
      </section>
    </section>
  );
}
