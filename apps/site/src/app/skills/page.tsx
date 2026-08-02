import { catalogue } from "@bas/catalog/generated/catalog";
import type { Metadata } from "next";
import { CatalogueExplorer, type CatalogueFilters } from "@/components/catalogue-explorer";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, SITE_NAME, SITE_URL, siteUrl } from "@/lib/site";

type SkillsSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function filtersFromSearchParams(params: SkillsSearchParams): CatalogueFilters {
  return {
    q: first(params.q),
    category: first(params.category),
    status: first(params.status),
    compatibility: first(params.compatibility),
  };
}

function hasActiveFilters(filters: CatalogueFilters): boolean {
  return Object.values(filters).some(Boolean);
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SkillsSearchParams>;
}): Promise<Metadata> {
  const filters = filtersFromSearchParams(await searchParams);

  return pageMetadata({
    title: "Agent Skills catalogue",
    description:
      "Search validated, portable Agent Skills packages by workflow, maturity, and compatibility.",
    path: "/skills",
    robots: hasActiveFilters(filters) ? { index: false, follow: true } : undefined,
  });
}

export default async function SkillsPage({
  searchParams,
}: {
  searchParams: Promise<SkillsSearchParams>;
}) {
  const params = await searchParams;
  const initialFilters = filtersFromSearchParams(params);
  const filtered = hasActiveFilters(initialFilters);

  return (
    <section className="shell section page-intro">
      <p className="overline">Validated catalogue</p>
      <h1>Skills explorer</h1>
      <p className="muted">
        Inspect portable workflow source, permissions, limits, and installation commands.
      </p>
      {!filtered ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Agent Skills catalogue",
            description:
              "Search validated, portable Agent Skills packages by workflow, maturity, and compatibility.",
            url: siteUrl("/skills"),
            isPartOf: { "@id": `${SITE_URL}/#website`, name: SITE_NAME },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: catalogue.skills.length,
              itemListElement: catalogue.skills.map((skill, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "CreativeWork",
                  name: skill.title,
                  description: skill.summary,
                  url: siteUrl(`/skills/${skill.slug}`),
                },
              })),
            },
          }}
        />
      ) : null}
      <CatalogueExplorer skills={catalogue.skills} initialFilters={initialFilters} />
    </section>
  );
}
