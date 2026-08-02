# Bespoke Agent Skills Blueprint

> Living product, design, engineering, content and operating specification for Bespoke Agent Skills.

| Field | Value |
| --- | --- |
| Product | Bespoke Agent Skills (BAS) |
| Document status | Approved for implementation |
| Blueprint version | 0.1.0 |
| Last updated | 2 August 2026 |
| Owner | Bespoke Technologies |
| Current remote | `https://github.com/Kingsley-A1/bespoke-technologies.git` |
| Target remote | `https://github.com/bespoke-technologies/agent-skills.git` |
| Public domain | `https://agent-skills.bespoketech.com.ng` |
| Default experience | Light theme, mobile-first |

## 1. Purpose of this document

This blueprint is the source of truth for what BAS is, how it should behave, how it should look, how its skills are authored, and what must be proven before a release is described as complete.

Future contributors and agents must read this document before planning or changing the product. When implementation and this blueprint disagree, stop and resolve the disagreement explicitly. Do not silently make the implementation the new specification or describe an unbuilt blueprint capability as shipped.

Update the version and decision log whenever an approved change alters product behaviour, information architecture, public commands, design tokens, manifest contracts, release gates or skill governance.

## 2. Product definition

Bespoke Agent Skills is a public, provider-neutral catalogue and distribution system for reusable AI-agent workflows created and governed by Bespoke Technologies.

BAS packages the procedural knowledge that makes AI work dependable:

- repository intake before assumptions;
- deliberate planning before structural work;
- product and visual quality beyond generic generated output;
- secure handling of authentication, data and tenant boundaries;
- deterministic checks where consistency matters;
- fresh evidence before completion claims;
- honest handoffs that name limitations and remaining work.

BAS is not another model, chat application or prompt gallery. It is the operating layer between a capable agent and production-quality work. The same skill should remain understandable and useful across Codex, Claude Code, Gemini CLI, Cursor, GitHub Copilot and other clients that support the open Agent Skills format.

### Product promise

> Reliable skills for serious AI work.

Supporting statement:

> Provider-neutral workflows for planning, designing, building, reviewing and verifying production software.

### North-star outcome

A developer can discover a skill, understand why it exists, inspect its source and verification status, copy one correct command, install it into a compatible agent, and use it without needing Bespoke-specific oral context.

## 3. Audience

### Primary users

- Product engineers using AI coding agents on real repositories.
- Technical founders who need repeatable, reviewable AI execution.
- Product designers and design engineers who want coherent, accessible output.
- Security-conscious teams adopting agentic workflows.
- Bespoke Technologies contributors working across products and providers.

### Secondary users

- Teams evaluating agent skills before organisation-wide adoption.
- Skill authors who want a quality and publishing standard.
- Open-source contributors improving a specific workflow.

### User jobs

Users come to BAS to:

1. Find a trustworthy skill for a concrete task.
2. Understand its trigger, scope, permissions and limitations.
3. Install or invoke it using a familiar command.
4. Verify provenance, version and review status.
5. Learn how it fits into a complete delivery workflow.
6. Contribute or report a problem without guessing the process.

## 4. Product principles

1. **Evidence before claims.** A green badge must link to a real check or immutable release record.
2. **Repository truth before assumptions.** Documentation never substitutes for inspecting the current execution path.
3. **Provider-neutral by default.** Core instructions describe outcomes and contracts, not model personality.
4. **Progressive disclosure.** Show the minimum needed to choose a skill, then reveal its full source and supporting resources.
5. **No silent capability duplication.** The website catalogue is generated from skill metadata, not separately hardcoded.
6. **Familiar commands, Bespoke clarity.** Use the open `npx skills` workflow at launch; make commands easy to copy, explain and adapt.
7. **Design is functional.** Hierarchy, responsiveness, accessibility and states are part of correctness.
8. **Security is a workflow.** Provenance, permissions, dependency review and rollback are visible product concepts.
9. **Small, meaningful releases.** Ship the useful catalogue before accounts, ratings or marketplace mechanics.
10. **No invented proof.** Never fabricate users, adoption numbers, testimonials, security certifications or compatibility results.

## 5. Scope

### Initial public release

The first public release includes:

- a polished public website;
- a searchable and filterable Skills Explorer;
- individual skill-detail pages;
- a provider and scope-aware install-command builder;
- the BAS workflow and Quality Standard;
- documentation for installation, invocation, updating and contribution;
- light theme by default and a complete dark theme;
- machine-readable well-known discovery;
- `/llms.txt` for agent-readable discovery;
- direct access to skill files and versioned downloads;
- the first complete BAS skill pack;
- validation, accessibility, browser and catalogue-generation tests;
- deployment-ready configuration for the public domain.

### Explicitly deferred

The initial release does not include:

- user accounts or profiles;
- payments or paid skills;
- public ratings, comments or popularity rankings;
- arbitrary third-party skill uploads;
- a database-backed content-management system;
- an npm-specific BAS wrapper CLI;
- community moderation tooling;
- model benchmarking claims without a repeatable evaluation harness.

These are deferred product decisions, not unfinished launch requirements.

## 6. System architecture

BAS uses one repository as the canonical source for skills, catalogue metadata, validation tooling, documentation and website presentation.

```text
Author edits a skill
        |
        v
Skill and catalogue validation
        |
        v
Generated typed catalogue
        |------------------------|
        v                        v
Public website             Machine endpoints
                                 |
                                 v
                         Compatible AI agents
```

### Architectural rules

- `skills/**` is the canonical capability source.
- Every public skill is a self-contained Agent Skills directory.
- The catalogue generator validates metadata and produces the website index.
- UI files must not contain a manually maintained list of skills.
- Invalid or duplicate skill metadata fails the build.
- A failed skill must never disappear silently from a partially generated catalogue.
- The public site can be statically generated; no production database is required for launch.
- Machine endpoints and human pages must be produced from the same validated data.

## 7. Target repository structure

```text
agent-skills/
|-- apps/
|   `-- site/                         # Next.js public catalogue
|-- packages/
|   `-- catalog/                      # Schemas, loaders and generated catalogue
|-- skills/
|   |-- bespoke-quality-workflow/
|   |   |-- SKILL.md
|   |   |-- agents/openai.yaml
|   |   |-- catalog.json
|   |   |-- references/
|   |   |-- scripts/
|   |   `-- assets/
|   `-- <additional-skill>/
|-- scripts/                           # Repository-wide validation/generation
|-- tests/                             # Cross-skill and distribution tests
|-- assets/
|   `-- brand/
|       `-- bas-logo-concept.png
|-- docs/                              # Public standards and contributor source
|-- Bespoke_Agent_Skill_Blueprint.md   # This living authority
|-- BAS_END_TO_END_BUILD_PROMPT.md     # Approved implementation mission
|-- pnpm-workspace.yaml
`-- package.json
```

Only create optional skill directories when they contain required resources. Do not add empty `scripts`, `references` or `assets` directories.

## 8. Skill package contract

Every public skill must:

- use a lowercase hyphenated directory name under 64 characters;
- contain `SKILL.md` with valid `name` and `description` frontmatter;
- make the directory name and frontmatter name identical;
- describe both what it does and when it triggers;
- keep the main instructions concise and move detailed material into one-level references;
- avoid deep reference chains;
- include deterministic scripts only when repeatability justifies them;
- declare environmental requirements and network needs;
- contain no credentials, production data or invented client facts;
- state destructive or external-write boundaries explicitly;
- expose complete behaviour rather than placeholder instructions;
- pass format, link, security and realistic usage checks before publication.

### Catalogue metadata

`catalog.json` extends the portable skill without polluting standard `SKILL.md` frontmatter. Its required public fields are:

- `title`;
- `summary`;
- `version` using semantic versioning;
- `status`: `stable`, `beta` or `experimental`;
- `category`;
- `tags`;
- `compatibility`;
- `permissions`;
- `networkAccess`;
- `securityReview`;
- `updatedAt`;
- `files`;
- `installSource`;
- `featured`.

The catalogue schema must reject unknown status/category values, malformed versions, invalid file paths and file declarations that do not exist.

## 9. Initial BAS skill pack

| Skill | Purpose | Initial status |
| --- | --- | --- |
| `bespoke-quality-workflow` | Routes work through intake, planning, implementation, review, verification and handoff. | Stable |
| `bespoke-repository-intake` | Establishes repository truth, boundaries, current behaviour and risk before edits. | Stable |
| `bespoke-evidence-gate` | Converts requirements into proof and blocks unsupported completion claims. | Stable |
| `bespoke-product-design` | Governs brand-aware, mobile-first, accessible and visually refined product work. | Beta |
| `bespoke-secure-change` | Governs authentication, migrations, tenant isolation, secrets and rollback. | Beta |
| `bespoke-motion-template-authoring` | Creates deterministic, manifest-driven video templates. | Beta |
| `bespoke-motion-render-qa` | Requires real render, media metadata and critical-frame inspection. | Beta |
| `bespoke-prompt-architect` | Turns objectives into precise, bounded, verifiable agent mission specifications. | Beta |

Stable means the workflow has been validated on representative tasks. Beta means complete and usable but still accumulating cross-provider evidence. Experimental skills may be listed only when clearly filtered and labelled.

## 10. Information architecture

### Public routes

| Route | Purpose |
| --- | --- |
| `/` | Product introduction, featured skills, workflow and trust contract |
| `/skills` | Complete searchable Skills Explorer |
| `/skills/[slug]` | Skill detail, source, files, command builder and verification |
| `/workflow` | How BAS skills combine into one delivery lifecycle |
| `/standards` | Quality, security, accessibility and publishing standard |
| `/docs` | Installation, use, updates, compatibility and contribution |
| `/about` | Product ownership, philosophy and public roadmap |
| `/llms.txt` | Compact machine-readable site map and documentation index |
| `/.well-known/skills/index.json` | Agent Skills discovery index |
| `/.well-known/skills/[slug]/SKILL.md` | Direct portable skill instructions |
| `/downloads/[slug]/[version]` | Immutable versioned skill archive |

### Navigation

The primary navigation contains:

- BAS wordmark;
- Skills;
- Workflow;
- Standards;
- Docs;
- GitHub;
- search trigger;
- theme toggle.

On mobile, preserve the wordmark, search, theme toggle and one menu control without crowding the header.

## 11. Homepage structure

The homepage order is fixed for the initial release.

### 11.1 Header

Use a compact, calm header. It may become subtly translucent after scrolling, but legibility and performance take priority over glass effects.

### 11.2 Hero

Required content:

- BAS wordmark;
- headline: `Reliable skills for serious AI work.`;
- supporting statement from Section 2;
- primary action: `Browse skills`;
- secondary GitHub action;
- copyable canonical install command;
- compatibility statement limited to agents actually supported by the installer;
- restrained workflow visualization: `Plan -> Build -> Verify`.

### 11.3 Trust strip

Four linked claims:

- Open Agent Skills format;
- Human reviewed;
- Versioned and auditable;
- Provider neutral.

Each claim links to an explanation or evidence surface.

### 11.4 Skills Explorer

Show featured skills first, with immediate search and category filters. Each card contains:

- title;
- summary;
- category;
- maturity;
- version;
- compatibility summary;
- security-review state;
- `Inspect` action;
- `Copy install` action.

### 11.5 Featured workflow

Render the stages:

```text
Repository Intake -> Understand -> Plan -> Design or Secure
-> Build and Test -> Review -> Verify -> Handoff
```

Selecting a stage reveals the associated skills without taking keyboard focus away from the control.

### 11.6 Quality Standard

Explain evidence, repository truth, secure boundaries, product design, accessibility and truthful handoff using concrete language rather than generic quality claims.

### 11.7 How it works

1. Choose a skill.
2. Install or invoke it.
3. Use it from a compatible agent.

### 11.8 Open-source call to action

Offer GitHub source, contribution guidance and security reporting. Do not manufacture community activity.

### 11.9 Footer

Include documentation, standards, GitHub, public domain, licence, security contact and current release version.

## 12. Skills Explorer and detail experience

### Search and filtering

- Search titles, summaries, tags and categories locally and instantly.
- Support category, maturity and compatibility filters.
- Keep filters shareable in the URL.
- Provide a clear empty state with a reset action.
- Expose total visible results through an accessible live region.
- Make the complete experience usable without a mouse.

### Command builder

The command builder asks only for information that changes the command:

- target agent or all supported agents;
- global or project scope;
- install or temporary use;
- selected skill.

It displays one command, explains its effects, and provides explicit copy success or failure feedback.

### Skill detail page

Required sections:

- purpose and trigger;
- maturity and version;
- compatibility and requirements;
- permissions and network access;
- install/use command builder;
- source `SKILL.md` preview;
- bundled files;
- verification evidence;
- known limitations;
- release history link;
- contribution and issue links.

## 13. Command language

Launch commands use the established `skills` CLI rather than introducing a second package manager.

```bash
# Discover
npx skills add https://agent-skills.bespoketech.com.ng --list

# Install one skill globally into all supported agents
npx skills add https://agent-skills.bespoketech.com.ng \
  --global --agent '*' --skill bespoke-quality-workflow --yes

# Install one skill into the current project
npx skills add https://agent-skills.bespoketech.com.ng \
  --skill bespoke-quality-workflow --yes

# Use one skill temporarily without installing it
npx skills use https://agent-skills.bespoketech.com.ng \
  --skill bespoke-quality-workflow

# Update installed global skills
npx skills update --global --yes
```

Documentation rules:

- show the shortest safe command first;
- provide a copy control for every runnable command;
- spell out the effect of global/project scope;
- use long flags in documentation for readability;
- never require a user to edit a generated command manually;
- offer PowerShell and POSIX multiline formatting only when a command wraps;
- validate commands in CI against the current CLI;
- never publish a command that depends on an unowned npm namespace.

A branded `bas` CLI may be considered after the npm namespace and maintenance contract are approved. It is not a launch dependency.

## 14. Visual identity

### BAS logo

The approved concept is a wide uppercase `BAS` wordmark with geometric letterforms and a small angled signal cut in the `A`. The signal cut represents a skill handing precise intent into agent execution.

Current concept asset:

`assets/brand/bas-logo-concept.png`

The generated raster is a direction reference, not the production master. Before launch, redraw it as an original SVG with flat fills, optical spacing, light and dark variants, a compact mark treatment, minimum-size rules and safe-area guidance. Do not auto-trace image-generation artefacts.

### Colour contract

The 70/20/10 ratio describes visual exposure across a composed screen, not the number of tokens in the palette.

#### 70% neutral foundation

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| Canvas | `#FDFDFD` | `#111318` | Page background |
| Surface | `#F6F8FB` | `#1A1D23` | Section contrast |
| Panel | `#FFFFFF` | `#2B313A` | Cards, drawers, command surfaces |
| Primary text | `#111318` | `#FDFDFD` | Main content |
| Muted text | `#66707D` | `#B3BCC8` | Supporting content |
| Border | `#E8EDF3` | `#49515C` | Dividers and component edges |

#### 20% Bespoke brand

| Token | Value | Use |
| --- | --- | --- |
| Primary blue | `#0A84FF` | Primary action, focus, selected state, BAS signal |
| Deep blue | `#0057D9` | Hover/pressed action and selected depth |
| Brand navy | `#0B1F3A` | Wordmark, high-emphasis brand surfaces |

Blue is a signal, not wallpaper. Large areas remain neutral. Never use a generic purple-blue AI gradient.

#### 10% semantic state

| Token | Value | Use |
| --- | --- | --- |
| Success | `#12B76A` | Verified, copied, passing |
| Warning | `#F5A524` | Beta, caution, partial support |
| Error | `#E5484D` | Failed, invalid, destructive warning |
| Info | `#0A84FF` | Neutral informational emphasis |

Semantic colour appears only when it communicates state. Never use error, warning or success colours decoratively.

### Typography

- Primary: self-hosted Inter Variable for product continuity with Bespoke Technologies.
- Code: self-hosted JetBrains Mono.
- Use sentence case for product copy.
- Use uppercase only for compact overlines and status labels.
- Keep body text at least 16px and code commands at least 14px.
- Use fluid type with bounded `clamp()` values; never allow a hero line to clip at a supported viewport.

### Shape and depth

- Use an 8px base spacing rhythm.
- Prefer 8px, 12px and 16px radii; reserve pills for filters/status.
- Use hairline borders and precise short shadows.
- Do not create nested card-within-card stacks when spacing or dividers can establish hierarchy.
- Reuse the angled `A` signal cut as a small rail, selected-state notch or motion cue.

### Motion

- Motion communicates entry, selection, copying or workflow progress.
- Default transitions stay between 150ms and 300ms.
- Use transform and opacity when possible.
- Avoid perpetual decorative motion near reading content.
- Respect `prefers-reduced-motion` without losing state meaning.

## 15. Theme behaviour

- Light mode is the first-visit default, regardless of operating-system preference.
- The header exposes one simple theme-toggle button from the first release.
- The button has an accessible name describing the action, not only the current theme.
- A user-selected theme persists locally.
- Apply the saved theme before first paint to prevent flashing.
- Both themes use the same semantic token names and component contracts.
- Dark mode is tested from day one; it is not a later palette inversion.
- Syntax, focus, disabled, hover, selected, success, warning and error states meet contrast requirements in both themes.

## 16. Component system

Initial reusable primitives:

- `Button`;
- `IconButton`;
- `LinkButton`;
- `Badge`;
- `Card`;
- `SkillCard`;
- `CommandBlock`;
- `CopyButton`;
- `FilterChip`;
- `SearchField`;
- `Select`;
- `Tabs`;
- `Drawer`;
- `Dialog`;
- `Tooltip`;
- `ThemeToggle`;
- `EmptyState`;
- `StatusNotice`;
- `Prose`;
- `PageHeader`;
- `SectionHeader`;
- `AppHeader`;
- `Footer`.

Every primitive must have typed variants, keyboard behaviour, visible focus, disabled/loading states, both themes, narrow/wide examples and tests proportional to its risk.

## 17. Content voice

BAS sounds:

- clear;
- premium;
- modern;
- confident;
- human;
- specific about evidence.

BAS avoids:

- hype;
- filler;
- generic solution language;
- exclamation marks;
- fake urgency;
- adjectives in place of outcomes;
- unverified superlatives;
- invented adoption or security claims.

Buttons begin with verbs. Error messages explain what happened, what was preserved and what the user can do next.

## 18. Accessibility requirements

- Conform to WCAG 2.2 AA.
- All functionality works with keyboard and common assistive technology.
- Provide one `main` landmark and correctly ordered headings per page.
- Maintain visible focus in light and dark themes.
- Provide at least 44x44px touch targets for primary mobile controls.
- Announce search-result changes and copy feedback appropriately.
- Keep status meaning available without colour.
- Support 200% zoom and reflow at 320 CSS pixels without horizontal page scrolling.
- Respect reduced motion.
- Run automated axe checks and manual keyboard checks on critical routes.

## 19. Responsive requirements

Design mobile first at 320px and scale deliberately through tablet and desktop.

- The hero command remains readable without horizontal page overflow.
- Filters use a compact mobile drawer and visible desktop controls.
- Skill cards use one, two or three columns according to available width, not device labels.
- Detail-page metadata moves above the source preview on narrow screens.
- Navigation never hides search, theme or the route to all skills.
- Test representative widths: 320, 375, 768, 1024 and 1440 CSS pixels.

## 20. Security and trust

- Treat every skill as executable supply-chain input.
- Display source, version, file list, required tools, network access and permissions.
- Validate paths against traversal and archive extraction limits.
- Never execute skill scripts in the public website build.
- Pin dependencies and review automated update diffs.
- Use protected release tags and immutable archives.
- Publish a security-reporting route and repository policy.
- Never expose tokens through client bundles, logs or examples.
- External links opened in new contexts use safe relationship attributes.
- Do not claim a formal audit or certification unless evidence exists.

## 21. Performance and SEO

- Prefer static rendering and server components.
- Keep the interactive client surface limited to search, filters, command building, copy feedback, theme and small workflow interactions.
- Avoid a heavyweight animation runtime for launch.
- Optimise and size all images explicitly.
- Self-host production fonts and subset them where practical.
- Produce metadata, canonical URLs, Open Graph images, sitemap and robots output.
- Target Lighthouse scores of at least 95 for Performance, Accessibility, Best Practices and SEO on `/`, `/skills` and one skill detail page under the documented test environment.
- Prevent layout shift from theme, fonts, cards or search results.

## 22. Testing and release gates

### Required automated evidence

- format and lint pass;
- strict typecheck passes;
- unit and component tests pass;
- catalogue schema and generation tests pass;
- every skill passes the Agent Skills validator;
- duplicate names and versions fail tests;
- missing declared files fail tests;
- generated machine endpoints match the catalogue;
- production build passes;
- Playwright critical journeys pass in Chromium;
- axe checks pass on critical routes in both themes;
- install commands are exercised against the local repository source;
- `git diff --check` is clean.

### Required human evidence

- keyboard-only navigation inspected;
- light and dark themes inspected at all representative widths;
- BAS logo inspected at header and compact sizes;
- copy, empty, loading, warning and error states inspected;
- no invented fact, testimonial, metric or certification appears;
- known limitations and unverified deployment boundaries are reported.

## 23. Content and release governance

### Skill lifecycle

1. Propose the workflow and concrete triggers.
2. Create the skill with the approved skill-creation tooling.
3. Add only necessary scripts, references and assets.
4. Validate structure and security boundaries.
5. Exercise the skill on representative tasks without leaking the expected answer.
6. Record results and known limitations.
7. Review and publish an immutable semantic version.
8. Update the catalogue through metadata, never UI hardcoding.

### Versioning

- Patch: clarification or compatible workflow correction.
- Minor: backward-compatible capability or resource addition.
- Major: changed behaviour, trigger, permission or output contract that can surprise existing users.
- Never replace a published archive in place.
- Deprecate visibly before removal and preserve old versions while documented consumers depend on them.

## 24. Delivery phases

### Phase 1: Repository and contracts

Establish workspace, schemas, generator, validation, design tokens and skill contracts.

### Phase 2: Public catalogue foundation

Build the shell, home, Skills Explorer, detail pages, documentation, standards, theme and responsive primitives.

### Phase 3: Initial skill pack

Author and validate every skill in Section 9, publishing stable and beta status truthfully.

### Phase 4: Distribution

Generate well-known discovery, direct files, versioned archives, commands and local installation evidence.

### Phase 5: Production evidence

Run full automated gates, browser/accessibility inspections, performance checks and deployment-readiness review.

## 25. Acceptance criteria

The initial release is accepted only when all of the following are evidenced:

- [ ] The website catalogue is generated entirely from validated skill metadata.
- [ ] Adding a valid skill directory and metadata makes it appear without editing a UI file.
- [ ] Duplicate names, invalid versions, broken paths and missing files fail the build.
- [ ] Home, Skills, skill detail, Workflow, Standards, Docs and About routes exist and are coherent.
- [ ] The homepage follows the section order in Section 11.
- [ ] Search, filters and URL state work with keyboard, pointer and mobile touch.
- [ ] The command builder produces correct install and temporary-use commands.
- [ ] Copy success and failure are both implemented and understandable.
- [ ] Light is the first-visit default and the dark theme is complete from launch.
- [ ] The theme toggle is accessible, persistent and free of first-paint flash.
- [ ] The 70% neutral, 20% brand and 10% semantic exposure rule is visible across representative screens.
- [ ] Bespoke blue is used as a signal rather than a dominant canvas.
- [ ] The production BAS logo is a clean SVG derived from, not auto-traced from, the approved raster concept.
- [ ] All representative widths pass without clipping or horizontal page overflow.
- [ ] Critical routes meet WCAG 2.2 AA and pass automated axe checks in both themes.
- [ ] `/.well-known/skills/index.json`, direct `SKILL.md` routes and `/llms.txt` are generated and valid.
- [ ] At least the three stable skills in Section 9 are complete, validated and installation-tested.
- [ ] Beta skills are complete and labelled; no placeholder skill is published.
- [ ] Public commands are tested against the current supported Skills CLI.
- [ ] Production build and all repository gates pass from a clean install.
- [ ] Lighthouse targets are met under a documented environment or deviations are reported with evidence.
- [ ] No invented user, client, metric, testimonial, certification or compatibility claim appears.
- [ ] The final handoff identifies deployment status, verified browsers, limitations and remaining work.

## 26. Working agreement for agents and contributors

- Read this blueprint, repository instructions and current code before editing.
- Preserve unrelated user work and report dirty-worktree conflicts.
- Treat the blueprint as approved design; do not reopen settled choices without contradictory evidence.
- Use applicable installed skills and read their complete instructions before acting.
- Keep implementation units focused and testable.
- Work test-first for behaviours and regression fixes.
- Diagnose failures before changing code.
- Never bypass a failing gate by weakening the gate.
- Run fresh verification before making completion claims.
- Do not publish, deploy, transfer ownership or merge without the authority required for that external action.

## 27. Decision log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-08-02 | Use one repository for skills, catalogue, docs and site. | Keeps human and machine descriptions aligned. |
| 2026-08-02 | Generate the UI catalogue from skill metadata. | Prevents hardcoded capability drift. |
| 2026-08-02 | Use the open `skills` CLI for launch. | Familiar, portable and faster than maintaining a new package manager. |
| 2026-08-02 | Default to light and ship complete dark mode immediately. | Meets the approved product direction without deferring theme architecture. |
| 2026-08-02 | Apply 70/20/10 as visual exposure. | Preserves neutral clarity while retaining Bespoke identity and truthful state colour. |
| 2026-08-02 | Use a wide BAS wordmark with an `A` signal cut. | Provides an ownable developer-product motif tied to agent handoff. |
| 2026-08-02 | Keep accounts, ratings and payments out of launch. | Ships the catalogue and skill value before marketplace complexity. |

## 28. How to update this blueprint

1. Identify the behaviour or contract that needs to change.
2. Verify the current implementation and public behaviour.
3. Record the proposed change, consequences and migration impact.
4. Obtain human approval for irreversible, brand, security or public-contract changes.
5. Update affected sections and acceptance criteria in the same change.
6. Increment the blueprint version.
7. Add a dated decision-log entry.
8. Update implementation and evidence only after the specification is coherent.
