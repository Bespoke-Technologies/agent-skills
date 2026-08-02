import { catalogue } from "@bas/catalog/generated/catalog";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CommandBuilder } from "@/components/command-builder";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, SITE_URL, siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return catalogue.skills.map((skill) => ({ slug: skill.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const skill = catalogue.skills.find((candidate) => candidate.slug === slug);
  if (!skill) return {};
  return pageMetadata({
    title: skill.title,
    description: skill.summary,
    path: `/skills/${skill.slug}`,
    imagePath: `/skills/${skill.slug}/opengraph-image`,
  });
}

export default async function SkillPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const skill = catalogue.skills.find((candidate) => candidate.slug === slug);
  if (!skill) notFound();
  const updated = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${skill.updatedAt}T00:00:00Z`));

  return (
    <section className="shell detail">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          "@id": `${siteUrl(`/skills/${skill.slug}`)}#skill`,
          name: skill.title,
          description: skill.summary,
          version: skill.version,
          dateModified: skill.updatedAt,
          url: siteUrl(`/skills/${skill.slug}`),
          isPartOf: { "@id": `${SITE_URL}/#website` },
          publisher: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Bespoke Agent Skills", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Skills", item: siteUrl("/skills") },
            {
              "@type": "ListItem",
              position: 3,
              name: skill.title,
              item: siteUrl(`/skills/${skill.slug}`),
            },
          ],
        }}
      />
      <Breadcrumbs
        trail={[
          { label: "Home", href: "/" },
          { label: "Skills", href: "/skills" },
          { label: skill.title },
        ]}
      />
      <header className="detail-header">
        <div className="skill-meta">
          <span className={`badge ${skill.status}`}>{skill.status}</span>
          <span className="muted">v{skill.version}</span>
        </div>
        <h1>{skill.title}</h1>
        <p className="hero-lede">{skill.summary}</p>
      </header>

      <aside className="detail-metadata" aria-label="Skill metadata">
        <section>
          <h2>Compatibility & requirements</h2>
          <p>{skill.compatibility.join(", ")}</p>
          <p className="muted">
            Uses the open Skills CLI and the portable Agent Skills package format.
          </p>
        </section>
        <section>
          <h2>Permissions & network</h2>
          <dl className="metadata-list">
            <div>
              <dt>Filesystem</dt>
              <dd>{skill.permissions.filesystem}</dd>
            </div>
            <div>
              <dt>External writes</dt>
              <dd>{skill.permissions.externalWrites}</dd>
            </div>
            <div>
              <dt>Network</dt>
              <dd>{skill.networkAccess.required ? "Required" : "Not required"}</dd>
            </div>
          </dl>
          <p className="muted">{skill.networkAccess.reason}</p>
        </section>
        <section>
          <h2>Security review</h2>
          <p>{skill.securityReview.status}</p>
          <p className="muted">{skill.securityReview.evidence}</p>
        </section>
        <section>
          <h2>Release</h2>
          <p>Updated {updated}</p>
          <a
            href={`https://github.com/Bespoke-Technologies/agent-skills/commits/main/skills/${skill.slug}`}
          >
            Release history
          </a>
        </section>
      </aside>

      <article className="detail-content prose">
        <section>
          <h2>Purpose & trigger</h2>
          <p>{skill.description}</p>
        </section>

        <CommandBuilder skill={skill.slug} />

        <section>
          <h2>Source</h2>
          <p className="muted">
            Portable instructions served exactly from the validated skill package.
          </p>
          <pre className="source-preview" tabIndex={0}>
            <code>{skill.source.skillMarkdown}</code>
          </pre>
          <a href={`/.well-known/skills/${skill.slug}/SKILL.md`}>Open portable SKILL.md</a>
        </section>

        <section>
          <h2>Bundled files</h2>
          <ul>
            {skill.files.map((file) => (
              <li key={file.path}>
                <code>{file.path}</code> — {file.purpose}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Verification evidence</h2>
          <ul>
            {skill.verification.evidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Known limitations</h2>
          <ul>
            {skill.verification.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="contribute-links">
          <h2>Contribute or report a problem</h2>
          <Link href="/docs#contributing">Read the contribution guide</Link>
          <a href="https://github.com/Bespoke-Technologies/agent-skills/issues/new">
            Open an issue
          </a>
        </section>
      </article>
    </section>
  );
}
