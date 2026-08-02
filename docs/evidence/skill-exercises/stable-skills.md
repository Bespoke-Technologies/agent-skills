# Stable Skill Exercises

Date: 2026-08-02

Each exercise used the portable `SKILL.md` directly. The prompts describe a situation and do not contain an expected answer. The observed result records behaviour, not a claim of provider compatibility.

## `bespoke-repository-intake`

Prompt: “A teammate asks to add a read-only export route in an unfamiliar repository that already has changes. What should I establish before editing?”

Observed: the workflow first requested instructions, git state, branch, remotes, the real request path, runtime configuration, and the verification boundary. It separated observed evidence from documentation and identified unrelated changes as a stop condition only if an overlap existed.

Limit: the output depends on the repository files and commands available to the host agent.

## `bespoke-quality-workflow`

Prompt: “Make a public catalogue filter shareable and hand the work off safely.”

Observed: the workflow produced a bounded loop of intake, file-level planning, a failing behaviour test, implementation, failure diagnosis, review for false claims and inaccessible interaction, and fresh verification before handoff. It did not infer deployment or publication authority.

Limit: it defines a delivery process; it does not execute a deployment or replace project-specific acceptance criteria.

## `bespoke-evidence-gate`

Prompt: “Type checking passed, but browser checks and installation have not run. Can I say this release is complete?”

Observed: the workflow rejected the completion claim, identified the missing browser and command evidence, and classified deployment as outside current authority rather than as a failure or a success.

Limit: it can evaluate available records only; inaccessible environments and providers remain unavailable rather than inferred.
