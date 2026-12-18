# SF Engineering Playbook

This repo is both a root SFDX project and a reusable engineering playbook for Salesforce work
(managed packages, internal orgs, integrations, Experience Cloud).

## Layout

| Path | Purpose |
|---|---|
| `sfdx-project.json`, `force-app/` | The SFDX project. Source of truth for deployable metadata. |
| `playbook/` | Our standards, one small markdown file each. `playbook/INDEX.md` is the map. |
| `projects/<name>/` | User-supplied requirement docs (any format, any layout). Contents are gitignored. |
| `projects/<name>/_playbook/` | Generated outputs: SCOPE, STANDARDS, GAPS, DESIGN, CHECKLIST, BUILD-PLAN. |
| `templates/` | Starting points for generated documents and downstream `CLAUDE.md`. |
| `.claude/skills/playbook-*` | Our skills (intake, design, review, scaffold, lookup). |
| `.claude/skills/vf-to-lwc-migration/` | Project-specific, single skill: VF dynamic page to LWR + LWC/Apex migration, plus CMS content creation. Bundles its references; needs the migration project repo's `docs/` and source to run. Not part of the generic playbook and not copied by `install-into-project.sh`. |
| `docs/` | ADRs, contributor guide. |

Salesforce platform skills come from the `salesforce` plugin marketplace (`forcedotcom/sf-skills`),
configured in `.claude/settings.json`. Do not copy those skills into this repo.

## How to work

1. **Requirements given** (a folder under `projects/`, or any path): use `playbook-intake`.
2. **Intake approved, gaps answered**: use `playbook-design`.
3. **Design approved, building**: use the installed sf-skills platform skills (Apex, Flow, LWC, metadata, deploy; pick by what
   each does), following the standards listed in the project's `STANDARDS.md`.
4. **Before calling work done**: use `playbook-review`.
5. **Any time you need a Salesforce fact** (a base component's attributes or events, a styling hook, a
   platform module, a limit): use `playbook-lookup`. The playbook holds rules, not facts; do not answer
   from memory.

Never skip the approval pause after intake and after design. Wrong assumptions are cheapest to fix there.

## Rules

- Load only the playbook files relevant to the task. Find them through `playbook/INDEX.md` tags,
  not by reading the whole folder.
- Never overwrite or edit a user's requirement documents. Write only to `_playbook/`.
- Ask when requirements are ambiguous; do not invent business rules. Record the question in `GAPS.md`.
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
sf org create scratch -f config/project-scratch-def.json -a dev -d
sf project deploy start -o dev
sf apex run test -o dev -c -r human -w 10
```
