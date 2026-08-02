import Link from "next/link";

export type Crumb = {
  label: string;
  href?: string;
};

/**
 * Renders the trail for pages nested below a top-level section. The final
 * crumb is the current page: it stays plain text and carries aria-current so
 * assistive technology does not announce it as a destination.
 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  if (trail.length < 2) return null;

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((crumb, index) => {
          const isCurrent = index === trail.length - 1;
          return (
            <li key={`${crumb.label}-${index}`}>
              {isCurrent || !crumb.href ? (
                <span aria-current={isCurrent ? "page" : undefined}>{crumb.label}</span>
              ) : (
                <Link href={crumb.href}>{crumb.label}</Link>
              )}
              {isCurrent ? null : (
                <span className="breadcrumb-separator" aria-hidden="true">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
