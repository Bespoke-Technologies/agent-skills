"use client";

import Link from "next/link";
import { useState } from "react";

type Skill = { slug: string; title: string; category: string; tags: readonly string[] };

const stages = [
  { label: "Repository intake", terms: ["engineering"] },
  { label: "Understand", terms: ["engineering", "workflow"] },
  { label: "Plan", terms: ["workflow", "prompting"] },
  { label: "Design or secure", terms: ["design", "security"] },
  { label: "Build & test", terms: ["motion", "quality"] },
  { label: "Review", terms: ["security", "quality"] },
  { label: "Verify", terms: ["quality"] },
  { label: "Handoff", terms: ["workflow", "quality"] },
] as const;

export function WorkflowRail({ skills }: { skills: readonly Skill[] }) {
  const [selected, setSelected] = useState(0);
  const stage = stages[selected] ?? stages[0];
  const associated = skills.filter(
    (skill) =>
      stage.terms.some((term) => term === skill.category) ||
      skill.tags.some((tag) => stage.terms.some((term) => term === tag)),
  );

  return (
    <div className="workflow-panel">
      <div className="workflow-rail" aria-label="Delivery lifecycle stages">
        {stages.map((item, index) => (
          <button
            className={selected === index ? "stage selected" : "stage"}
            type="button"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
            key={item.label}
          >
            <span>{index + 1}</span>
            {item.label}
          </button>
        ))}
      </div>
      <div
        className="workflow-result"
        role="region"
        aria-live="polite"
        aria-label={`${stage.label} skills`}
      >
        <p className="overline">Selected stage</p>
        <h3>{stage.label}</h3>
        <ul>
          {associated.map((skill) => (
            <li key={skill.slug}>
              <Link href={`/skills/${skill.slug}`}>{skill.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
