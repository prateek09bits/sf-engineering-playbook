# Contributing to the playbook

## Adding or changing a standard

1. Put one topic per file under `playbook/<area>/`. Keep it short and checkable: rules a reviewer can verify.
2. Start the file with frontmatter: `title`, `applies-to`, `triggers`.
3. Add a row to `playbook/INDEX.md`. Skills find standards only through that table.
4. If it changes a project-type preset, update `playbook/project-types/`.
5. Open a PR. Lasting deviations from earlier standards need an ADR in `docs/adr/`.

## Adding or changing a skill

Playbook skills live in `.claude/skills/playbook-*/SKILL.md`. Keep each focused on one stage and
keep the human approval stops. Salesforce platform skills are not copied here; they come from
`forcedotcom/sf-skills` via the plugin marketplace in `.claude/settings.json`.

## Reviewing

Standards should be verifiable, current for the supported API version, and not duplicate
platform skills. Remove rules that no one enforces.
