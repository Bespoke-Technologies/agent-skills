"use client";

import { buildSkillCommand } from "@bas/catalog/commands";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CopyButton } from "./copy-button";

type Skill = {
  slug: string;
  title: string;
  summary: string;
  status: "stable" | "beta" | "experimental";
  category: string;
  version: string;
  tags: readonly string[];
  compatibility: readonly string[];
  securityReview: { status: string };
};

export type CatalogueFilters = {
  q?: string | undefined;
  category?: string | undefined;
  status?: string | undefined;
  compatibility?: string | undefined;
};

const ALL = "all";
const statuses = ["stable", "beta", "experimental"];

function toFilterValue(value: string): string {
  return value
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/(^-|-$)/g, "");
}

export function CatalogueExplorer({
  skills,
  initialFilters = {},
}: {
  skills: readonly Skill[];
  initialFilters?: CatalogueFilters;
}) {
  const categories = useMemo(
    () => [...new Set(skills.map((skill) => skill.category))].sort(),
    [skills],
  );
  const compatibilities = useMemo(
    () => [...new Set(skills.flatMap((skill) => skill.compatibility))].sort(),
    [skills],
  );
  const [q, setQ] = useState(initialFilters.q ?? "");
  const [category, setCategory] = useState(
    categories.includes(initialFilters.category ?? "") ? (initialFilters.category ?? ALL) : ALL,
  );
  const [status, setStatus] = useState(
    statuses.includes(initialFilters.status ?? "") ? (initialFilters.status ?? ALL) : ALL,
  );
  const [compatibility, setCompatibility] = useState(
    compatibilities.some((item) => toFilterValue(item) === initialFilters.compatibility)
      ? (initialFilters.compatibility ?? ALL)
      : ALL,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const readLocation = () => {
      const params = new URLSearchParams(window.location.search);
      const nextCategory = params.get("category") ?? ALL;
      const nextStatus = params.get("status") ?? ALL;
      const nextCompatibility = params.get("compatibility") ?? ALL;
      setQ(params.get("q") ?? "");
      setCategory(categories.includes(nextCategory) ? nextCategory : ALL);
      setStatus(statuses.includes(nextStatus) ? nextStatus : ALL);
      setCompatibility(
        compatibilities.some((item) => toFilterValue(item) === nextCompatibility)
          ? nextCompatibility
          : ALL,
      );
    };
    window.addEventListener("popstate", readLocation);
    return () => window.removeEventListener("popstate", readLocation);
  }, [categories, compatibilities]);

  useEffect(() => {
    if (window.location.hash === "#skill-search") {
      document.getElementById("skill-search")?.focus();
    }
  }, []);

  const updateFilter = (name: keyof CatalogueFilters, value: string) => {
    if (name === "q") setQ(value);
    if (name === "category") setCategory(value);
    if (name === "status") setStatus(value);
    if (name === "compatibility") setCompatibility(value);
    const next = new URLSearchParams(window.location.search);
    if (!value || value === ALL) next.delete(name);
    else next.set(name, value);
    const pathname = window.location.pathname;
    window.history.replaceState(null, "", next.size ? `${pathname}?${next}` : pathname);
  };

  const found = useMemo(() => {
    const query = q.trim().toLowerCase();
    return skills.filter((skill) => {
      const searchable =
        `${skill.title} ${skill.summary} ${skill.category} ${skill.tags.join(" ")}`.toLowerCase();
      return (
        searchable.includes(query) &&
        (category === ALL || skill.category === category) &&
        (status === ALL || skill.status === status) &&
        (compatibility === ALL ||
          skill.compatibility.some((item) => toFilterValue(item) === compatibility))
      );
    });
  }, [category, compatibility, q, skills, status]);

  const reset = () => {
    setQ("");
    setCategory(ALL);
    setStatus(ALL);
    setCompatibility(ALL);
    window.history.replaceState(null, "", window.location.pathname);
  };

  return (
    <div>
      <div className="filters" role="group" aria-label="Skill filters">
        <label className="search-field" htmlFor="skill-search">
          <span className="sr-only">Search skills</span>
          <input
            id="skill-search"
            name="q"
            type="search"
            autoComplete="off"
            value={q}
            onChange={(event) => updateFilter("q", event.target.value)}
            placeholder="Search titles, tags, or categories…"
          />
        </label>
        <div className="filter-disclosure">
          <button
            className="filter-toggle"
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="filter-selects"
            onClick={() => setFiltersOpen((current) => !current)}
          >
            Filters
          </button>
          <div id="filter-selects" className="filter-selects" data-open={filtersOpen}>
            <label>
              <span className="sr-only">Filter by category</span>
              <select
                name="category"
                value={category}
                onChange={(event) => updateFilter("category", event.target.value)}
              >
                <option value={ALL}>All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by maturity</span>
              <select
                name="status"
                value={status}
                onChange={(event) => updateFilter("status", event.target.value)}
              >
                <option value={ALL}>All maturity</option>
                <option value="stable">Stable</option>
                <option value="beta">Beta</option>
                <option value="experimental">Experimental</option>
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by compatibility</span>
              <select
                name="compatibility"
                value={compatibility}
                onChange={(event) => updateFilter("compatibility", event.target.value)}
              >
                <option value={ALL}>All compatibility</option>
                {compatibilities.map((item) => (
                  <option key={item} value={toFilterValue(item)}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
      <p className="muted result-count" role="status" aria-live="polite" aria-atomic="true">
        {found.length} {found.length === 1 ? "skill" : "skills"} visible
      </p>
      <h2 className="sr-only">Catalogue results</h2>
      {found.length ? (
        <div className="grid skill-grid">
          {found.map((skill) => (
            <article className="panel skill" key={skill.slug}>
              <div className="skill-meta">
                <span className={`badge ${skill.status}`}>{skill.status}</span>
                <span className="muted">v{skill.version}</span>
              </div>
              <h3>
                <Link href={`/skills/${skill.slug}`}>{skill.title}</Link>
              </h3>
              <p className="muted">{skill.summary}</p>
              <dl className="card-facts">
                <div>
                  <dt>Category</dt>
                  <dd>{skill.category}</dd>
                </div>
                <div>
                  <dt>Compatibility</dt>
                  <dd>{skill.compatibility.join(", ")}</dd>
                </div>
                <div>
                  <dt>Review</dt>
                  <dd>{skill.securityReview.status}</dd>
                </div>
              </dl>
              <div className="card-actions">
                <Link className="button secondary" href={`/skills/${skill.slug}`}>
                  Inspect
                </Link>
                <CopyButton
                  className="text-button"
                  label="Copy install"
                  value={buildSkillCommand({
                    action: "install",
                    skill: skill.slug,
                    scope: "project",
                    agent: "*",
                  })}
                />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel empty-state">
          <h3>No skills match these filters.</h3>
          <p className="muted">Try another search or reset every filter.</p>
          <button className="button secondary" type="button" onClick={reset}>
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
