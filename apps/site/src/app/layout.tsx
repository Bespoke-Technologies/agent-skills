import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import "./globals.css";
import { ThemeScript } from "./theme-script";

const siteUrl = "https://agent-skills.bespoketech.com.ng";

export const metadata: Metadata = {
  title: { default: "Bespoke Agent Skills", template: "%s · BAS" },
  description: "Reliable, inspectable Agent Skills packages for serious AI work.",
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Bespoke Agent Skills",
    description: "Reliable, inspectable Agent Skills packages for serious AI work.",
    type: "website",
    url: siteUrl,
  },
};

export const viewport: Viewport = { themeColor: "#FDFDFD", colorScheme: "light dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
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
              <p className="muted">Reliable skills for serious AI work.</p>
              <p className="muted">agent-skills.bespoketech.com.ng · v0.1.0</p>
            </div>
            <nav aria-label="Footer navigation">
              <Link href="/docs">Documentation</Link>
              <Link href="/standards">Standards</Link>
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
