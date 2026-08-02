import type { Metadata } from "next";

export const SITE_URL = "https://agent-skills.bespoketech.com.ng";
export const SITE_NAME = "Bespoke Agent Skills";
export const SITE_DESCRIPTION =
  "Provider-neutral Agent Skills packages for planning, designing, building, reviewing, and verifying production software.";

export function siteUrl(path = "/"): string {
  if (path === "/" || path.length === 0) return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function fullPageTitle(title: string): string {
  return title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
}

export function pageMetadata({
  title,
  description,
  path,
  robots,
  imagePath = "/opengraph-image",
}: {
  title: string;
  description: string;
  path: string;
  robots?: Metadata["robots"];
  imagePath?: string;
}): Metadata {
  const url = siteUrl(path);
  const fullTitle = fullPageTitle(title);
  const image = siteUrl(imagePath);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots,
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url,
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}
