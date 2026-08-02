import { ImageResponse } from "next/og";
import { SocialCard } from "@/components/social-card";
import { SITE_DESCRIPTION } from "@/lib/site";

export const alt = "Bespoke Agent Skills: Evidence-Backed Agent Workflows";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <SocialCard
      label="Open Agent Skills catalogue"
      title="Evidence-backed agent workflows."
      description={SITE_DESCRIPTION}
    />,
    size,
  );
}
