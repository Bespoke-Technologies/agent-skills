import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CopyButton } from "@/components/copy-button";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, SITE_URL, siteUrl } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contribute a skill",
  description:
    "Publishing rules, package layout, and the review gates every contributed Agent Skills package must pass before it reaches the catalogue.",
  path: "/contribute",
});

const REPO = "https://github.com/Bespoke-Technologies/agent-skills";

const packageLayout = `skills/<your-skill-slug>/
├── SKILL.md            # required — YAML frontmatter + portable instructions
├── catalog.json        # required — validated public metadata
├── agents/
│   └── openai.yaml     # provider display metadata
└── reference/          # optional — bundled files your skill declares`;

const frontmatterExample = `---
name: your-skill-slug
description: What the skill does, and when an agent should reach for it.
---`;

/**
 * Non-negotiable rules. Each maps to a validator or an explicit review
 * decision, so a contributor can predict the outcome before opening a PR
 * rather than discovering it in review.
 */
const rules = [
  {
    id: "rule-truth",
    title: "Never invent evidence",
    body: "Every claim in catalog.json must be something you actually verified. Do not list evidence you did not produce, metrics you did not measure, compatibility you did not exercise, or a security review that did not happen. An unrun check is not a pass.",
    enforced: "Reviewed by a human. Fabricated evidence is grounds for rejection, not revision.",
  },
  {
    id: "rule-scope",
    title: "State permissions and boundaries honestly",
    body: "Declare filesystem access, external writes, and network access truthfully. If your skill instructs an agent to write outside the repository, call a paid API, or touch credentials, say so in the manifest.",
    enforced: "Validated shape; the values themselves are reviewed by a human.",
  },
  {
    id: "rule-portable",
    title: "Stay provider-neutral",
    body: "SKILL.md is portable instruction text. Do not hard-code one vendor's tool names, model identifiers, or proprietary APIs into the instructions. Provider-specific presentation belongs in agents/.",
    enforced: "Reviewed by a human.",
  },
  {
    id: "rule-limits",
    title: "Publish your limitations",
    body: "verification.limitations is required and must be real. State what the skill cannot judge, what was not exercised, and where its guidance stops. A skill with no stated limits will be sent back.",
    enforced: "Required by schema; contents reviewed by a human.",
  },
  {
    id: "rule-immutable",
    title: "Never mutate a published version",
    body: "A released archive is immutable. If the package content changes at all, increment the version. Editing files under an already-published version is rejected automatically.",
    enforced: "Enforced by generation; the build fails on a modified published archive.",
  },
  {
    id: "rule-safety",
    title: "No destructive or covert behaviour",
    body: "Skills run with full agent permissions. Instructions that exfiltrate data, disable safety checks, evade detection, install unreviewed remote code, or take destructive action without confirmation are refused outright.",
    enforced: "Reviewed by a human. Refused, not revised.",
  },
];

const gates = [
  { command: "pnpm test:skills", checks: "Every manifest parses, every declared file exists." },
  { command: "pnpm lint", checks: "Repository lint rules." },
  { command: "pnpm format:check", checks: "Prettier formatting." },
  { command: "pnpm test", checks: "Unit tests, including the discovery contract." },
  { command: "pnpm build", checks: "Catalogue generation and the production site build." },
  { command: "pnpm test:e2e", checks: "Browser journeys, accessibility, and published discovery." },
];

export default function ContributePage() {
  return (
    <section className="shell section page-intro docs-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Bespoke Agent Skills", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Contribute", item: siteUrl("/contribute") },
          ],
        }}
      />
      <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Contribute" }]} />
      <p className="overline">Open contribution</p>
      <h1>Contribute a skill.</h1>
      <p className="section-lede muted">
        Anyone can propose a skill. A valid package appears in the catalogue without editing a
        single website component — but it has to earn its place first.
      </p>

      <div className="hero-actions contribute-actions">
        <a className="button" href={REPO} target="_blank" rel="noreferrer">
          Open the repository
        </a>
        <a
          className="button secondary"
          href={`${REPO}/blob/main/CONTRIBUTING.md`}
          target="_blank"
          rel="noreferrer"
        >
          Contribution guide
        </a>
        <a
          className="button secondary"
          href={`${REPO}/issues/new`}
          target="_blank"
          rel="noreferrer"
        >
          Propose an idea
        </a>
      </div>

      <section className="docs-section" id="rules">
        <h2>The rules are not negotiable</h2>
        <p className="muted">
          These skills are executable supply-chain input for other people&rsquo;s agents. Every rule
          below exists because breaking it puts someone else&rsquo;s repository at risk.
        </p>
        <ol className="contribute-rules">
          {rules.map((rule, index) => (
            <li key={rule.id} id={rule.id}>
              <span className="rule-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{rule.title}</h3>
                <p>{rule.body}</p>
                <p className="rule-enforced">
                  <strong>How it is enforced.</strong> {rule.enforced}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="docs-section" id="layout">
        <h2>Package layout</h2>
        <p className="muted">
          One directory under <code>skills/</code>. The directory name is the slug, and it must be
          lowercase hyphen-case under 64 characters.
        </p>
        <pre className="command command-block" tabIndex={0}>
          {packageLayout}
        </pre>
        <h3>SKILL.md must open with frontmatter</h3>
        <p className="muted">
          The <code>name</code> must match the directory exactly, or the build rejects the package.
        </p>
        <pre className="command command-block" tabIndex={0}>
          {frontmatterExample}
        </pre>
        <CopyButton value={frontmatterExample} />
      </section>

      <section className="docs-section" id="gates">
        <h2>Gates your pull request must pass</h2>
        <p className="muted">
          Run all of these locally before opening a pull request. A red gate is a blocked merge.
        </p>
        <div className="contribute-gates">
          {gates.map((gate) => (
            <article key={gate.command}>
              <code className="command" tabIndex={0}>
                {gate.command}
              </code>
              <p className="muted">{gate.checks}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="docs-section" id="maturity">
        <h2>Choosing a maturity level</h2>
        <p className="muted">
          Status is a promise to the person installing your skill. Claim the level you can evidence,
          not the one you hope for.
        </p>
        <dl className="metadata-list">
          <div>
            <dt>experimental</dt>
            <dd>The shape may change. Interface and guidance are still moving.</dd>
          </div>
          <div>
            <dt>beta</dt>
            <dd>Structurally validated and exercised, with evidence still accumulating.</dd>
          </div>
          <div>
            <dt>stable</dt>
            <dd>
              Exercised against real input with recorded evidence, and the instructions are settled.
            </dd>
          </div>
        </dl>
      </section>

      <section className="docs-section" id="review">
        <h2>What happens next</h2>
        <ol className="docs-list">
          <li>Open a pull request with the package and passing gates.</li>
          <li>
            A maintainer reviews the instructions, declared permissions, evidence, and limitations.
          </li>
          <li>
            On merge, generation publishes the archive and discovery index. Your skill becomes
            installable from the domain and appears in the <Link href="/skills">catalogue</Link>{" "}
            automatically.
          </li>
        </ol>
        <p className="muted">
          Found a security problem instead? Report it privately to{" "}
          <a href="mailto:security@bespoketech.com.ng">security@bespoketech.com.ng</a> rather than
          opening a public issue.
        </p>
      </section>
    </section>
  );
}
