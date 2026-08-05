# Install Footprint Evidence

Date: 2026-08-04

## Reported failure

Installing a skill into a project created a dot-directory for every agent the
CLI knows about instead of writing to the project's skills directory. A user
who ran the published install command in an ordinary project was left with
50-plus new top-level folders — `.aider-desk`, `.augment`, `.autohand`, `.bob`,
`.codeartsdoer`, `.iflow`, `.inferencesh`, `.jazz`, `.junie`, `.kilocode`,
`.kiro`, `.kode`, `.lingma`, `.mcpjam`, `.moxby`, `.mux`, `.neovate`, `.ona`,
and the rest — for agents they have never installed.

## Root cause

Two independent facts combine.

**1. Every published command targeted `--agent '*'`.**

`packages/catalog/src/commands.ts` hard-coded `--agent '*'`, and the docs page,
the catalogue explorer, and the command builder all passed `agent: "*"` as the
default. In the CLI (`skills@1.5.21`, `dist/cli.mjs`), `'*'` does not mean
"every agent you have" — it expands to `Object.keys(agents)`, all 75 known
agents:

```js
if (options.agent?.includes("*")) {
  targetAgents = validAgents;
  log.info(`Installing to all ${targetAgents.length} agents`);
}
```

19 of those 75 share the portable `.agents/skills` directory. The other 56 each
own a private one, so `'*'` is a request for 57 project directories.

**2. The well-known install path has no "agent not present" guard.**

The CLI has three installers. `installSkillForAgent` (git and local sources)
and `installBlobSkillForAgent` both skip a non-universal agent at project scope
when that agent's directory is not already in the project:

```js
if (!isGlobal && !isUniversalAgent(agentType)) {
  if (
    !existsSync(join(cwd, agents[agentType].skillsDir.split("/")[0])) &&
    agentType !== "claude-code"
  )
    return {
      success: true,
      path: canonicalDir,
      canonicalPath: canonicalDir,
      mode: "symlink",
      skipped: true,
    };
}
```

`installWellKnownSkillForAgent` — the path taken when the source is a
`/.well-known/` discovery endpoint, which is how this domain serves every skill
— omits that block entirely and goes straight to `createSymlink`. So the same
command that creates two directories from a GitHub source creates 54 from this
domain.

This is a CLI-side asymmetry we do not control. What we control is the command
we tell people to run, and it was the worst available one.

## Reproduction

`skills@1.5.21`, clean temporary directories, the repository's generated
`apps/site/public/` tree served over HTTP the way the origin serves it.

| Source          | `--agent`               | Top-level directories created              |
| --------------- | ----------------------- | ------------------------------------------ |
| well-known HTTP | `'*'`                   | **54** — `.agents`, `.claude`, and 52 more |
| well-known HTTP | `universal`             | 1 — `.agents`                              |
| well-known HTTP | `claude-code universal` | 2 — `.agents`, `.claude`                   |
| local directory | `'*'`                   | 2 — `.agents`, `.claude` (guard applies)   |

The 52 extra directories each hold a symlink back to
`.agents/skills/<skill>`, so disk cost is negligible — the damage is to the
project tree, the file explorer, and every subsequent diff. On Windows the link
is a directory junction, and where the junction cannot be created the CLI falls
back to writing a full copy.

## Fix

`packages/catalog/src/commands.ts`:

- `BAS_AGENTS` now lists real CLI agent identifiers (`universal`, `claude-code`,
  `codex`, `cursor`, `*`) instead of `["*", "codex"]`.
- `BAS_DEFAULT_AGENTS` is `["claude-code", "universal"]`. Omitting `agent`
  yields that pair, so no caller can fall into the wildcard by accident.
- `agent` accepts a list. `--agent` consumes every following non-dash token, so
  a multi-agent target is still one flag.
- Unknown agent identifiers and `'*'` combined with a named agent are rejected
  at build time.
- New `uninstall` action emits `npx skills remove --all`. `remove --agent '*'`
  is rejected by the CLI — the value is validated before the wildcard is
  expanded — so `--all` is the only wildcard removal that works.

Site surfaces (`docs/page.tsx`, `catalogue-explorer.tsx`,
`command-builder.tsx`) all take the default. The command builder's agent picker
now names the directories each choice creates, and the all-agent option is
labelled with its cost rather than presented as the sensible maximum.

The docs page gains a "Where the files land" section and three troubleshooting
entries: the directory explosion and how to clean it up, `--yes` without
`--agent` falling back to all agents when none are detected, and the
space-separated `--agent` list.

## Regression guards

- `tests/commands/build.test.ts` asserts no install action emits `'*'` unless
  the caller asks for it, across both scopes and both sources.
- `scripts/test-commands.mts` runs the actual published install command against
  the real published index over HTTP and fails unless the project contains
  exactly `.agents` and `.claude` afterwards. This is the gate that would have
  caught the defect: it exercises the well-known path, which is the only path
  where the guard is missing.
- `apps/site/e2e/critical-journeys.spec.ts` pins the command builder's default
  to the non-wildcard target.

## Cleanup for an affected project

```
npx skills remove --all
```

then delete the leftover `<agent>/skills` directory shells — removal empties
them but does not remove the directories themselves. Keep `.agents/` and the
directory belonging to the agent you actually run.

## Upstream

The missing guard in `installWellKnownSkillForAgent` is a defect in
`vercel-labs/skills`, not in this catalogue. Worth reporting; the fix here does
not depend on it, because naming agents explicitly is correct regardless.
