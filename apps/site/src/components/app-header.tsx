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
] as const;

export function AppHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="header">
      <div className="shell header-row">
        <Link className="brand-link" href="/" aria-label="Bespoke Agent Skills home">
          <Image
            className="wordmark logo-light"
            src="/brand/bas-wordmark-light.svg"
            width={360}
            height={120}
            priority
            alt="BAS"
          />
          <Image
            className="wordmark logo-dark"
            src="/brand/bas-wordmark-dark.svg"
            width={360}
            height={120}
            priority
            alt=""
            aria-hidden="true"
          />
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {primaryLinks.map(([label, href]) => (
            <Link href={href} key={href}>
              {label}
            </Link>
          ))}
          <a
            href="https://github.com/Bespoke-Technologies/agent-skills"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </nav>

        <div className="header-actions">
          <Link className="header-search" href="/skills#skill-search">
            <span aria-hidden="true">⌕</span>
            <span>Search</span>
          </Link>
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
            href="https://github.com/Bespoke-Technologies/agent-skills"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </div>
      </nav>
    </header>
  );
}
