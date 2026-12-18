# Playbook changelog

Versioning of the playbook (`knowledge/standards/VERSION`): **major** = a standard removed or a rule that makes
existing compliant code non-compliant; **minor** = new standard or new rule; **patch** = wording, fixes,
review-date refreshes. Downstream projects compare their copy's `VERSION` with this one
(`tools/update-in-project.sh`).

## 1.0.0 - 2026-12-18
**Breaking: the repository layout changed.** Rules, cloud profiles and templates now live under one folder, `knowledge/`.
- `playbook/` is now `knowledge/standards/`. Inside it, `data-model/` is `data/`; `devops/` and `managed-package/` are merged into `delivery/`; the testing standards moved to `apex/apex-testing.md` and `lwc/lwc-jest.md`; `agentforce/`, `omnistudio/` and `field-service/` are in `products/`; `project-types/` is `presets/`.
- `sf-clouds/` is now `knowledge/clouds/`, and its template is `knowledge/templates/cloud/`. `templates/` is now `knowledge/templates/`.
- `knowledge/templates/project/` (the blank SCOPE, GAPS, DESIGN and similar documents) is now `knowledge/templates/structured-project/`, so it is not confused with the `projects/` workspace.
- `scripts/repo/` is now `tools/`. The unused sample Apex and SOQL scripts were removed.
- `docs/CONTRIBUTING.md` moved to `.github/CONTRIBUTING.md`.
- The project-specific `vf-to-lwc-migration` skill is no longer kept in this repo. `.claude/` now holds only `settings.json` and the system skills.
- `sf-skills` is now cloned into each project (`./sf-skills`, gitignored). The installer clones it (`--no-clone` to skip), `playbook-lookup` clones it if it is missing, searches it first, and goes to the web only when the library has nothing. The plugin marketplace is optional. For SLDS questions it also uses the Lightning Design System site (reachable through web search or a pasted page; the site itself is JavaScript-rendered and cannot be fetched).
- `playbook-skill-create` now creates user skills in `~/.claude/skills/` (personal) by default; a project-level `.claude/skills/` is used only when the skill is specific to that project. This repo's `.claude/skills/` holds only the `playbook-*` system skills.
- The installer and updater use the new paths. They never replace cloud folders a project has built, and they skip user skills.
- **Migrating a project that copied the old layout:** run `tools/install-into-project.sh <project>` to add `knowledge/` and `tools/`, then review and delete the old `playbook/`, `sf-clouds/` and `templates/` folders in that project. Entries below this one use the old paths.

## 0.8.0 - 2026-12-18
- Skills are now split into **system** (`playbook-*`, `metadata.scope: system`, owned and updated by the playbook) and **user** (any other name, `metadata.scope: user`, made by users, never overwritten by the installer or updater). Personal skills can live in `~/.claude/skills/`. See `docs/SKILLS.md`.
- `skills-check.js` enforces scope and prefix and has `--list`; the installer and updater skip a target skill whose scope is `user`.
- `playbook-skill-create` builds user skills by default.

## 0.7.0 - 2026-12-18
- Added the `playbook-skill-create` skill and `templates/skill/SKILL.md`: builds a new skill from requirements (any input), checks whether a skill, standard, script or upstream skill already covers it, follows current skill-authoring practice (verified through `playbook-lookup`), validates it, and tests its triggers.
- Added `scripts/repo/skills-check.js` (`npm run skills:check`, also run in CI): validates skill name, description limits, frontmatter, size and referenced files. Deterministic, no AI.
- The installer and updater now also carry `sf-clouds-index.js` and `skills-check.js`.

## 0.6.0 - 2026-12-18
- Added `sf-clouds/`: one folder per cloud (architecture, configuration, security and permissions, objects and fields, integrations and automation, discovery and audit), built **on demand** from `sf-clouds/_template/` by the new `playbook-cloud-build` skill, shaped by the user's choice of cloud and native/unmanaged versus managed package (or a generic profile). Nothing is pre-filled.
- Added `scripts/repo/sf-clouds-index.js` (`npm run clouds:index`, `npm run clouds:check`, also run in CI): generates and validates the cloud index from each cloud's frontmatter. Deterministic, no AI.
- Intake and design now match requirements to clouds and build a missing cloud folder themselves.
- Org-probe guidance: an object is absent only on `NOT_FOUND`; any other failure means the probe failed.

## 0.5.0 - 2026-12-18
- Skills now work autonomously: intake continues into design when nothing is blocking, design continues into the build, review fixes mechanical issues itself, and every skill runs `playbook-lookup` on its own when it needs a Salesforce fact. They stop only for a blocking business decision, an exception to a standard, an irreversible or outward action, or the same step failing twice.
- Non-blocking gaps are closed with a recorded default instead of a question.
- `playbook-lookup` now searches a local clone of `sf-skills` (found automatically) before going to GitHub or the web.
- `.claude/settings.json` allows read-only lookups (web search, GitHub fetches, read-only `sf` queries) so lookups do not stop for a prompt.

## 0.4.0 - 2026-12-18
- Added `playbook/POLICY.md`: our own targets (coverage, bulk test size, PR size, class size, debounce, review period) in one place; standards refer to them by key.
- Removed stored platform facts (governor limits, timeouts, retention window, minimum coverage, data-skew threshold, SLDS colour proportions) from the standards. They are now looked up live.
- Removed hardcoded sf-skills skill names from standards and skills; skills are found by function.
- `playbook-lookup` now discovers its sources at run time (installed sf-skills, latest sf-skills on GitHub, web search, the org) and also covers limits, API versions and CLI syntax.
- Added the "Rules, not facts" notice to every standard.

## 0.3.0 - 2026-12-18
- Added 12 LWC and UI standards: lifecycle and rendering, shadow DOM and CSS scoping, SLDS 2 and theming,
  events and communication, data access, templates and directives, navigation and platform APIs,
  performance, UI error handling, LWC security, i18n and RTL, Aura migration and TypeScript.
- Added the `playbook-lookup` skill: component, attribute, hook and platform facts are fetched on demand
  from `sf-skills` (installed or latest on GitHub), not stored in the playbook.
- Every LWC standard now carries a "rules, not facts" notice.
- Policy: the playbook stores rules and decisions only; versioned facts are looked up (see CONTRIBUTING).

## 0.2.0 - 2026-12-18
- Added standards: `principles/documentation`, `apex/logging-framework`, `data-model/data-migration`,
  `data-model/reporting-and-analytics`, `devops/release-management`, `agentforce/agentforce-and-ai`,
  `omnistudio/omnistudio`, `field-service/field-service`.
- Added `last-reviewed` to every standard.
- Project-type presets now point to the new standards.
- Added this changelog and `VERSION`.

## 0.1.0 - 2026-12-17
- Initial playbook: principles, apex, lwc, flows, data model, integration, security, managed package,
  devops, testing, and four project-type presets.
