# SF Engineering Playbook

This repo is both a root SFDX project and a reusable engineering playbook for Salesforce work
(managed packages, internal orgs, integrations, Experience Cloud).

## Layout

| Path | Purpose |
|---|---|
| `sfdx-project.json`, `force-app/` | The SFDX project. Source of truth for deployable metadata. |
| `knowledge/standards/` | Our rules, one small markdown file each. `INDEX.md` is the map; `POLICY.md` holds our own targets. |
| `knowledge/clouds/` | One folder per cloud (architecture, configuration, security, objects, integrations, discovery). Built on demand from `knowledge/templates/cloud/` by `playbook-cloud-build`; the index is generated. |
| `knowledge/templates/` | Starting points: `structured-project/` (the six generated documents), `cloud/`, `skill/` and a downstream `CLAUDE.md`. Each folder under `knowledge/` has a README or index. |
| `projects/<name>/` | Empty by default. User-supplied requirement docs (any name, format, layout). Contents are gitignored. |
| `projects/<name>/_playbook/` | Generated outputs: SCOPE, STANDARDS, GAPS, DESIGN, CHECKLIST, BUILD-PLAN. |
| `tools/` | Our scripts: installer, updater, cloud index (`sf-clouds-index.js`), skill checks (`skills-check.js`). |
| `.claude/skills/playbook-*` | **System skills** (intake, design, review, scaffold, lookup, cloud-build, skill-create). Owned by the playbook, updated and copied to other projects by the installer. |
| `.claude/skills/<other>/` | **User skills**: any name without the `playbook-` prefix. Made with `playbook-skill-create` from `knowledge/templates/skill/`, never overwritten by the installer. Personal ones go in `~/.claude/skills/` (the default location for a skill you create). See `docs/SKILLS.md`. List them: `node tools/skills-check.js --list`. |
| `docs/` | Setup guide, skills guide, ADRs. The contributor guide is `.github/CONTRIBUTING.md`. |

Salesforce platform skills come from `forcedotcom/sf-skills`, cloned into `./sf-skills` (gitignored; `playbook-lookup`
clones it if it is missing). Never commit it or copy its skills into this repo. Anything the library does not cover is
looked up on the web by `playbook-lookup`. Installing the same library as plugins (`.claude/settings.json`) is optional.

## How to work

1. **Requirements given** (a folder under `projects/`, or any path): use `playbook-intake`.
2. **Scope resolved** (no blocking gaps): `playbook-design`. Intake continues into it by itself.
3. **Design done, building**: use the sf-skills platform skills, installed or read from the `./sf-skills` clone (Apex, Flow, LWC, metadata, deploy; pick by what
   each does), following the standards listed in the project's `STANDARDS.md`.
4. **Before calling work done**: use `playbook-review`.
5. **Any time you need a Salesforce fact** (a base component's attributes or events, a styling hook, a
   platform module, a limit): use `playbook-lookup`. The playbook holds rules, not facts; do not answer
   from memory.

**Work autonomously.** Take each step through to the end yourself, run `playbook-lookup` as soon as you need a
fact, and resolve non-blocking questions with a recorded default. Stop and ask only for: a **blocking** business
decision, an **exception to a standard**, an **irreversible or outward action** (deploy to a shared or production
org, delete data or metadata, push, send anything off this machine), or the same step failing twice.

## Rules

- Load only the playbook files relevant to the task. Find them through `knowledge/standards/INDEX.md` tags,
  not by reading the whole folder.
- Never overwrite or edit a user's requirement documents. Write only to `_playbook/`.
- Do not invent business rules. Ask only about **blocking** ambiguity; resolve the rest with a default and record it
  as an assumption (and anything still open in `GAPS.md`).
- Playbook standards win over generic habits. If a standard seems wrong for a project, say so and
  record an exception in `DESIGN.md`; do not silently deviate.
- Apex API version, deploy targets and namespace come from `sfdx-project.json`. Do not hardcode.
- Keep `force-app/` deployable: only real metadata belongs there.

## Commands

```
npm install            # one-time
npm run test:unit      # LWC Jest
npm run lint           # ESLint for LWC/Aura
npm run prettier       # format Apex, JS, HTML, JSON
npm run clouds:check   # cloud folders and their generated index
npm run skills:check   # skill names, scopes, description limits, references
sf org create scratch -f config/project-scratch-def.json -a dev -d
sf project deploy start -o dev
sf apex run test -o dev -c -r human -w 10
```
