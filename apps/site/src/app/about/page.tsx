import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About the catalogue",
  description:
    "Bespoke Agent Skills is an open, provider-neutral catalogue of dependable AI-agent workflows maintained by Bespoke Technologies.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <section className="shell section page-intro">
      <p className="overline">About BAS</p>
      <h1>Built for inspectable agent work.</h1>
      <p className="section-lede muted">
        Bespoke Agent Skills is maintained by Bespoke Technologies as an open, provider-neutral
        catalogue for dependable AI-agent workflows.
      </p>
      <div className="quality-layout">
        <section>
          <h2>Product philosophy</h2>
          <p>
            Agents should begin from repository truth, make bounded changes, and support public
            claims with evidence. The catalogue keeps those expectations executable and reviewable.
          </p>
        </section>
        <section>
          <h2>Public roadmap boundary</h2>
          <p>
            Accounts, rankings, payments, a CMS, third-party uploads, and a BAS wrapper CLI are
            deliberately outside this release. Source review and portable distribution come first.
          </p>
        </section>
      </div>
    </section>
  );
}
