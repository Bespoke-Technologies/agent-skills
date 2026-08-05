"use client";

import { useState } from "react";
import { buildSkillCommand, type BasAgent } from "@bas/catalog/commands";
import { CopyButton } from "./copy-button";

function wrapCommand(command: string, shell: "posix" | "powershell"): string {
  if (command.length <= 88) return command;
  const continuation = shell === "powershell" ? " `" : " \\";
  return command.replaceAll(" --", `${continuation}\n  --`);
}

/**
 * Each target is described by the directories it actually creates, because the
 * only surprising outcome here is directory count. "Every known agent" writes
 * 57 of them and is kept as a deliberate choice rather than a default.
 */
type AgentTarget = {
  id: string;
  label: string;
  agents: readonly BasAgent[];
  directories: string;
};

const defaultAgentTarget: AgentTarget = {
  id: "recommended",
  label: "Claude Code + portable (recommended)",
  agents: ["claude-code", "universal"],
  directories: ".agents/skills and .claude/skills",
};

const agentTargets: readonly AgentTarget[] = [
  defaultAgentTarget,
  {
    id: "universal",
    label: "Portable only — Codex, Cursor, Copilot, Gemini CLI, Cline, Zed…",
    agents: ["universal"] as const,
    directories: ".agents/skills only",
  },
  {
    id: "claude-code",
    label: "Claude Code only",
    agents: ["claude-code"] as const,
    directories: ".agents/skills and .claude/skills",
  },
  {
    id: "all",
    label: "Every known agent (creates 57 directories)",
    agents: ["*"],
    directories: "one directory for each of the CLI's 75 agents",
  },
];

export function CommandBuilder({ skill }: { skill: string }) {
  const [mode, setMode] = useState<"install" | "use">("install");
  const [scope, setScope] = useState<"project" | "global">("project");
  const [targetId, setTargetId] = useState<string>(defaultAgentTarget.id);
  const [shell, setShell] = useState<"posix" | "powershell">("posix");
  const target = agentTargets.find((entry) => entry.id === targetId) ?? defaultAgentTarget;
  const command =
    mode === "use"
      ? buildSkillCommand({ action: "use", skill })
      : buildSkillCommand({ action: "install", skill, scope, agent: target.agents });
  const explanation =
    mode === "use"
      ? "Loads the selected skill for one temporary invocation without installing files."
      : scope === "global"
        ? `Installs the selected skill into user-level agent directories. Writes ${target.directories}.`
        : `Installs the selected skill into the current project. Writes ${target.directories}.`;

  return (
    <section className="command-builder" id="commands" aria-labelledby="command-builder-title">
      <p className="overline">Skills CLI</p>
      <h2 id="command-builder-title">Install or use</h2>
      <div className="command-options">
        <label>
          <span>Action</span>
          <select
            name="command-mode"
            value={mode}
            onChange={(event) => setMode(event.target.value as "install" | "use")}
            aria-label="Command mode"
          >
            <option value="install">Install</option>
            <option value="use">Temporary use</option>
          </select>
        </label>
        {mode === "install" ? (
          <>
            <label>
              <span>Scope</span>
              <select
                name="install-scope"
                value={scope}
                onChange={(event) => setScope(event.target.value as "project" | "global")}
                aria-label="Installation scope"
              >
                <option value="project">Current project</option>
                <option value="global">Global</option>
              </select>
            </label>
            <label>
              <span>Agent</span>
              <select
                name="target-agent"
                value={targetId}
                onChange={(event) => setTargetId(event.target.value)}
                aria-label="Target agent"
              >
                {agentTargets.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : null}
        <label>
          <span>Shell</span>
          <select
            name="shell"
            value={shell}
            onChange={(event) => setShell(event.target.value as "posix" | "powershell")}
            aria-label="Shell formatting"
          >
            <option value="posix">POSIX</option>
            <option value="powershell">PowerShell</option>
          </select>
        </label>
      </div>
      <code className="command" aria-label="Generated command" data-command={command} tabIndex={0}>
        {wrapCommand(command, shell)}
      </code>
      <p className="muted">{explanation}</p>
      <CopyButton value={command} />
    </section>
  );
}
