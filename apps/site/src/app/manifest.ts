import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bespoke Agent Skills",
    short_name: "BAS",
    description:
      "Provider-neutral Agent Skills packages for planning, designing, building, reviewing, and verifying production software.",
    start_url: "/",
    display: "browser",
    background_color: "#FDFDFD",
    theme_color: "#0A84FF",
    icons: [{ src: "/brand/bas-logo-concept.png", sizes: "1786x876", type: "image/png" }],
  };
}
