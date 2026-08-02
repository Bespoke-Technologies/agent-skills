import { catalogue } from "@bas/catalog/generated/catalog";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { SocialCard } from "@/components/social-card";

export const alt = "A Bespoke Agent Skills package";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return catalogue.skills.map((skill) => ({ slug: skill.slug }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const skill = catalogue.skills.find((candidate) => candidate.slug === slug);
  if (!skill) notFound();

  return new ImageResponse(
    <SocialCard
      label={`${skill.status} package | v${skill.version}`}
      title={skill.title}
      description={skill.summary}
    />,
    size,
  );
}
