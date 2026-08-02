import { ImageResponse } from "next/og";
import { SocialCard } from "@/components/social-card";
import { SITE_DESCRIPTION } from "@/lib/site";

export const alt = "Bespoke Agent Skills: Reliable skills for serious AI work";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <SocialCard
      label="Open Agent Skills catalogue"
      title="Reliable skills for serious AI work."
      description={SITE_DESCRIPTION}
    />,
    size,
  );
}
