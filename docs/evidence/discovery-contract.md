# Discovery Contract Evidence

Date: 2026-08-02

## Reported failure

`npx skills add https://agent-skills.bespoketech.com.ng --global --yes` failed for every flag combination with two stacked messages:

```
No well-known skills found; trying direct download...
Downloaded URL is not a valid SKILL.md file or supported archive
```

## Root cause

The published index was a shape the CLI does not accept. `packages/catalog/src/generate.ts` emitted:

```json
{
  "format": "open-agent-skills",
  "skills": [{ "name": "...", "version": "...", "url": "...", "download": "..." }]
}
```

The `skills` CLI (npm `skills@1.5.21`, `dist/cli.mjs`) probes `/.well-known/agent-skills/index.json` then `/.well-known/skills/index.json`, and `normalizeIndex` accepts exactly two documents:

| Branch | Selected by                                                              | Entry requirements                                                                         |
| ------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| v0.2.0 | `$schema` = `https://schemas.agentskills.io/discovery/0.2.0/schema.json` | `name`, `description`, `type` (`skill-md`\|`archive`), `url`, `digest` (`sha256:<64 hex>`) |
| v0.1.0 | `$schema` absent                                                         | `name`, `description`, `files[]` containing `SKILL.md`                                     |

`format` is not `$schema`, so the document fell to the **legacy v0.1.0 branch**, where `isValidSkillEntryV1` rejected every entry for missing `description` and `files`. One invalid entry discards the entire index, discovery returned zero skills, and the CLI fell back to downloading the source URL — which serves the HTML app shell, producing the second message.

The second message was never the fault; it was the fallback failing.

Observed directly against production before any change:

```
/.well-known/agent-skills/index.json -> HTTP 404
/.well-known/skills/index.json       -> HTTP 200, keys: format, generatedAt, skills
  $schema: undefined  -> branch: v0.1.0 legacy
  first entry v1 checks -> description: false | files array: false | has SKILL.md: false
```

## Fix

`packages/catalog/src/discovery.ts` builds a v0.2.0 document; `generate.ts` publishes it to **both** probed directories with mirrored `SKILL.md` files, because the CLI rewrites a bare `/.well-known/<dir>/<name>` source onto `<name>/SKILL.md`.

Entry `url`s are origin-absolute so one document is valid at every mirror. Digests are computed from the **staged** archive bytes — an already-published archive is kept verbatim under the immutability rule, and the CLI silently discards any entry whose recomputed sha256 disagrees with what the origin serves.

Generation now fails loudly on a skill slug, description, or digest the CLI would reject, rather than publishing an unresolvable entry.

## Verification

All runs used the real `skills@1.5.21` CLI from clean temporary directories against a local production build (`next build` + `next start`).

| Path                                                              | Result                                             |
| ----------------------------------------------------------------- | -------------------------------------------------- |
| `add <origin> --list`                                             | 8 skills listed                                    |
| `add <origin> --yes`                                              | 8 skills installed                                 |
| `add <origin> --agent '*' --skill bespoke-quality-workflow --yes` | exactly `bespoke-quality-workflow` installed       |
| `add <origin> --agent '*' --skill bespoke-evidence-gate --yes`    | exactly `bespoke-evidence-gate` installed          |
| `add <origin> --skill '*' --agent '*' --yes`                      | 8 skills installed                                 |
| `add <origin>/.well-known/skills/<slug>`                          | resolves the index (CLI lists all; see limitation) |
| `add https://github.com/Bespoke-Technologies/agent-skills --list` | 8 skills — already working before the fix          |
| `use <origin> --skill bespoke-quality-workflow`                   | emits portable instructions                        |

Archives deliver the full package (`SKILL.md`, `catalog.json`, `agents/openai.yaml`), and the installed `SKILL.md` is byte-identical to the canonical source.

### Regression guards

- `tests/catalog/discovery.test.ts` validates generated indexes against a faithful re-implementation of the CLI's `isValidSkillEntryV2`, checks digests against the artefacts on disk, and asserts generation rejects invalid entries.
- `apps/site/e2e/critical-journeys.spec.ts` asserts both well-known directories serve a v0.2.0 index whose digests match the bytes the server returns.
- `scripts/test-commands.mts` now serves the generated `public/` tree over HTTP and drives the real CLI against it. Previously it only exercised local-directory discovery and never made an HTTP request, which is why the malformed index shipped with every gate green.

The new gate was confirmed to catch the original defect: restoring the `format: "open-agent-skills"` document to **both** directories fails it with `Published discovery index did not resolve bespoke-evidence-gate over HTTP`, and it passes again once restored. Regressing only one directory still passes, because the CLI falls back to the other — both mirrors must stay valid.

## Gates

| Gate                                 | Result              |
| ------------------------------------ | ------------------- |
| `eslint .`                           | pass                |
| `tsc --noEmit` (site, catalog)       | pass                |
| `vitest run tests/`                  | 18 passed (5 files) |
| `tsx scripts/validate-skills.mts`    | 8 skills validated  |
| `tsx scripts/test-commands.mts`      | pass, both stages   |
| `next build`                         | exit 0, 29 routes   |
| `playwright test --project=chromium` | 45 passed           |

## Limitations

- The live domain was **not** redeployed; production still serves the broken index until these changes are committed and deployed. No DNS or deployment change was made.
- `--global` was not executed, because it writes into the operator's real user-level agent directories. Scope does not affect discovery, which is where the defect was; project scope was verified end to end.
- A per-skill URL such as `/.well-known/skills/<slug>` resolves the whole index rather than that one skill — this is CLI behaviour in `tryWellKnownInstall`, not a site defect. `--skill <name>` is the selector.
- On Windows the CLI exits with `0xC0000409` after completing an HTTP-sourced `--list`; the gate asserts on emitted output rather than exit status for that reason.
- Visual snapshot baselines were refreshed to the new design during this work.
