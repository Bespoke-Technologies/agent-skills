"use client";

import { useState } from "react";
import { buildSkillCommand, type BasAgent } from "@bas/catalog/commands";
import { CopyButton } from "./copy-button";

function wrapCommand(command: string, shell: "posix" | "powershell"): string {
  if (command.length <= 88) return command;
  const continuation = shell === "powershell" ? " `" : " \\";
  return command.replaceAll(" --", `${continuation}\n  --`);
}

export function CommandBuilder({ skill }: { skill: string }) {
  const [mode, setMode] = useState<"install" | "use">("install");
  const [scope, setScope] = useState<"project" | "global">("project");
  const [agent, setAgent] = useState<BasAgent>("*");
  const [shell, setShell] = useState<"posix" | "powershell">("posix");
  const command =
    mode === "use"
      ? buildSkillCommand({ action: "use", skill })
      : buildSkillCommand({ action: "install", skill, scope, agent });
  const explanation =
    mode === "use"
      ? "Loads the selected skill for one temporary invocation without installing files."
      : scope === "global"
        ? "Installs the selected skill in user-level locations for the chosen agent target."
        : "Installs the selected skill into the current project for the chosen agent target.";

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
                value={agent}
                onChange={(event) => setAgent(event.target.value as BasAgent)}
                aria-label="Target agent"
              >
                <option value="*">All supported agents</option>
                <option value="codex">Codex</option>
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
