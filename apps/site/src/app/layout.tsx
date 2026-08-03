import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { JsonLd } from "@/components/json-ld";
import "./globals.css";
import { ThemeScript } from "./theme-script";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: "Bespoke Agent Skills | Evidence-Backed Agent Workflows",
    template: "%s | Bespoke Agent Skills",
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  alternates: { canonical: SITE_URL },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/brand/bas-logo-concept.png", type: "image/png" }],
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Bespoke Agent Skills | Evidence-Backed Agent Workflows",
    description: SITE_DESCRIPTION,
    type: "website",
    locale: "en_GB",
    siteName: SITE_NAME,
    url: SITE_URL,
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Bespoke Agent Skills: Evidence-Backed Agent Workflows",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bespoke Agent Skills | Evidence-Backed Agent Workflows",
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/twitter-image`],
  },
};

export const viewport: Viewport = { themeColor: "#FDFDFD", colorScheme: "light dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@id": `${SITE_URL}/#organization`,
                "@type": "Organization",
                name: "Bespoke Technologies",
                url: SITE_URL,
                logo: `${SITE_URL}/brand/bas-logo-concept.png`,
                sameAs: ["https://github.com/Bespoke-Technologies/agent-skills"],
              },
              {
                "@id": `${SITE_URL}/#website`,
                "@type": "WebSite",
                name: SITE_NAME,
                url: SITE_URL,
                description: SITE_DESCRIPTION,
                publisher: { "@id": `${SITE_URL}/#organization` },
              },
            ],
          }}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <AppHeader />
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="shell footer-grid">
            <div>
              <strong>Bespoke Agent Skills</strong>
              <p className="muted">Evidence-backed agent workflows.</p>
              <p className="muted">agent-skills.bespoketech.com.ng · v0.1.0</p>
            </div>
            <nav aria-label="Footer navigation">
              <Link href="/docs">Documentation</Link>
              <Link href="/standards">Standards</Link>
              <Link href="/contribute">Contribute</Link>
              <a href="https://github.com/Bespoke-Technologies/agent-skills">GitHub</a>
              <a href="https://github.com/Bespoke-Technologies/agent-skills/blob/main/LICENSE">
                MIT licence
              </a>
              <a href="mailto:security@bespoketech.com.ng">Security contact</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
