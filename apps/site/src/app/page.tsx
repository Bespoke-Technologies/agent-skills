import { buildSkillCommand } from "@bas/catalog/commands";
import { catalogue } from "@bas/catalog/generated/catalog";
import Link from "next/link";
import { CatalogueExplorer } from "@/components/catalogue-explorer";
import { CopyButton } from "@/components/copy-button";
import { WorkflowRail } from "@/components/workflow-rail";

const canonicalInstall = buildSkillCommand({
  action: "install",
  skill: "bespoke-quality-workflow",
  scope: "global",
  agent: "*",
});

export default function Home() {
  const featured = catalogue.skills.filter((skill) => skill.featured);

  return (
    <>
      <section className="shell hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="overline">Bespoke Agent Skills</p>
          <h1 id="hero-title">
            Reliable Agentic Skills for Disciplined, Consistent, Production-grade Workflows.
          </h1>
          <p className="hero-lede">
            Provider-neutral Agent Skills packages for repository-aware planning, design, secure
            implementation, review, and evidence-backed delivery.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/skills">
              Browse skills
            </Link>
            <a
              className="button secondary"
              href="https://github.com/Bespoke-Technologies/agent-skills"
            >
              View GitHub
            </a>
          </div>
        </div>
        <div className="hero-command">
          <div className="signal-rail" aria-hidden="true" />
          <p className="overline">Canonical install</p>
          <code className="command" tabIndex={0}>
            {canonicalInstall}
          </code>
          <CopyButton value={canonicalInstall} />
          <p className="muted">Open Agent Skills format · current Skills CLI</p>
          <p className="workflow-mini" aria-label="Plan, then build, then verify">
            Plan <span aria-hidden="true">→</span> Build <span aria-hidden="true">→</span> Verify
          </p>
        </div>
      </section>

      <section className="trust-strip" aria-label="Trust contract">
        <div className="shell trust-grid">
          <Link href="/standards#format">Open Agent Skills format</Link>
          <Link href="/standards#review">Human reviewed</Link>
          <Link href="/standards#versioning">Versioned & auditable</Link>
          <Link href="/docs#compatibility">Provider neutral</Link>
        </div>
      </section>

      <section className="section" aria-labelledby="featured-title">
        <div className="shell">
          <p className="overline">Manifest-driven</p>
          <h2 id="featured-title">Featured skills</h2>
          <p className="section-lede muted">
            Search validated metadata. Inspect the full source before installing anything.
          </p>
          <CatalogueExplorer skills={featured} />
        </div>
      </section>

      <section className="section surface-section" aria-labelledby="workflow-title">
        <div className="shell">
          <p className="overline">Featured workflow</p>
          <h2 id="workflow-title">One delivery lifecycle</h2>
          <p className="section-lede muted">
            Select a stage to see the manifest-derived skills that support it.
          </p>
          <WorkflowRail skills={catalogue.skills} />
        </div>
      </section>

      <section className="section" aria-labelledby="quality-title">
        <div className="shell quality-layout">
          <div>
            <p className="overline">Quality standard</p>
            <h2 id="quality-title">Quality is a product contract.</h2>
          </div>
          <div className="quality-points">
            <p>
              <strong>Repository truth.</strong> Inspect the actual system before changing it.
            </p>
            <p>
              <strong>Secure boundaries.</strong> State permissions, network access, and external
              writes.
            </p>
            <p>
              <strong>Product & accessibility.</strong> Treat responsive, keyboard, and theme states
              as correctness.
            </p>
            <p>
              <strong>Truthful handoff.</strong> Match every completion claim to fresh evidence.
            </p>
          </div>
        </div>
      </section>

      <section className="section surface-section" aria-labelledby="how-title">
        <div className="shell">
          <p className="overline">Three steps</p>
          <h2 id="how-title">How it works</h2>
          <ol className="how-grid">
            <li>
              <span>01</span>
              <h3>Choose a skill</h3>
              <p>Search the catalogue and inspect its source, permissions, evidence, and limits.</p>
            </li>
            <li>
              <span>02</span>
              <h3>Install or invoke it</h3>
              <p>Build one tested Skills CLI command for your project or global agent scope.</p>
            </li>
            <li>
              <span>03</span>
              <h3>Use it from your agent</h3>
              <p>Trigger the portable workflow from a compatible Agent Skills client.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section open-source" aria-labelledby="open-source-title">
        <div className="shell open-source-layout">
          <div>
            <p className="overline">Open source</p>
            <h2 id="open-source-title">Open source, inspectable by default.</h2>
            <p className="muted">
              Review every instruction, propose a contribution, or report a security concern without
              creating an account.
            </p>
          </div>
          <div className="open-source-actions">
            <a className="button" href="https://github.com/Bespoke-Technologies/agent-skills">
              Inspect the repository
            </a>
            <Link className="button secondary" href="/docs#contributing">
              Contribution guide
            </Link>
            <a className="text-link" href="mailto:security@bespoketech.com.ng">
              Report a security concern
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
