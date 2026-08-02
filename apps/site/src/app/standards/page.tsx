import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Agent Skills quality standard",
  description:
    "Understand the BAS standard for portable Agent Skills packages, visible permissions, evidence, accessibility, and secure publishing boundaries.",
  path: "/standards",
});

export default function StandardsPage() {
  return (
    <section className="shell section page-intro">
      <p className="overline">Publishing contract</p>
      <h1>Quality standard</h1>
      <p className="section-lede muted">
        Every published BAS skill is executable supply-chain input. Source, version, files,
        permissions, network access, evidence, and limits remain visible.
      </p>
      <div className="grid standards-grid">
        <section className="panel" id="format">
          <h2>Open format</h2>
          <p>Each package contains portable SKILL.md instructions and validated metadata.</p>
        </section>
        <section className="panel" id="review">
          <h2>Human review</h2>
          <p>
            Triggers, permission boundaries, network access, and limitations receive an explicit
            review.
          </p>
        </section>
        <section className="panel" id="versioning">
          <h2>Versioning</h2>
          <p>Semantic versions identify releases; published archives are immutable by version.</p>
        </section>
        <section className="panel">
          <h2>Evidence</h2>
          <p>
            Completion and maturity claims map to fresh checks or a clearly stated verification
            boundary.
          </p>
        </section>
        <section className="panel">
          <h2>Security</h2>
          <p>
            External writes, secrets, data boundaries, dependency risk, and rollback remain
            explicit.
          </p>
        </section>
        <section className="panel">
          <h2>Accessibility</h2>
          <p>
            Keyboard use, contrast, responsive reflow, themes, and reduced motion are correctness
            checks.
          </p>
        </section>
      </div>
    </section>
  );
}
