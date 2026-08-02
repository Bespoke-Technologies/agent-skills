# Contributing to Bespoke Agent Skills

Contributions must preserve the provider-neutral Agent Skills package contract and the manifest-driven catalogue.

1. Add or update one complete package under `skills/`.
2. Keep `SKILL.md` concise, imperative, and trigger-rich.
3. Generate `agents/openai.yaml` with the installed skill-creator generator.
4. Declare honest `catalog.json` permissions, network access, evidence, and limitations.
5. Run `pnpm test:skills`, `pnpm test:catalog`, and the full quality gates before opening a pull request.

Do not add a public skill that is skeletal, aspirational, or missing representative exercise evidence. Report security concerns privately to security@bespoketech.com.ng.
