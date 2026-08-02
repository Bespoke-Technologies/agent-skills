import { catalogue } from "@bas/catalog/generated/catalog";
import { CatalogueExplorer, type CatalogueFilters } from "@/components/catalogue-explorer";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SkillsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialFilters: CatalogueFilters = {
    q: first(params.q),
    category: first(params.category),
    status: first(params.status),
    compatibility: first(params.compatibility),
  };

  return (
    <section className="shell section page-intro">
      <p className="overline">Validated catalogue</p>
      <h1>Skills explorer</h1>
      <p className="muted">
        Inspect portable workflow source, permissions, limits, and installation commands.
      </p>
      <CatalogueExplorer skills={catalogue.skills} initialFilters={initialFilters} />
    </section>
  );
}
