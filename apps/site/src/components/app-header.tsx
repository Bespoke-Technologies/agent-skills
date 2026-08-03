"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ThemeToggle } from "./theme-toggle";

const primaryLinks = [
  ["Skills", "/skills"],
  ["Workflow", "/workflow"],
  ["Standards", "/standards"],
  ["Docs", "/docs"],
  ["Contribute", "/contribute"],
] as const;

const REPO_URL = "https://github.com/Bespoke-Technologies/agent-skills";

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
      />
    </svg>
  );
}

export function AppHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="header">
      <div className="shell header-row">
        <Link className="brand-link" href="/" aria-label="Bespoke Agent Skills home">
          <span className="brand-logo">
            <Image src="/brand/bas-logo-concept.png" width={1786} height={876} priority alt="BAS" />
          </span>
          <span className="brand-name">Bespoke Agent Skills</span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {primaryLinks.map(([label, href]) => (
            <Link href={href} key={href}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link className="header-search" href="/skills#skill-search">
            <span aria-hidden="true">⌕</span>
            <span>Search</span>
          </Link>
          <a className="github-button" href={REPO_URL} target="_blank" rel="noreferrer">
            <GitHubMark />
            <span>GitHub</span>
          </a>
          <ThemeToggle />
          <button
            className="icon menu-toggle"
            type="button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((current) => !current)}
          >
            <span aria-hidden="true">{open ? "×" : "Menu"}</span>
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        className="mobile-nav"
        aria-label="Mobile navigation"
        hidden={!open}
      >
        <div className="shell mobile-nav-links">
          {primaryLinks.map(([label, href]) => (
            <Link href={href} key={href} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <a
            className="mobile-github"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
          >
            <GitHubMark />
            <span>GitHub</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
