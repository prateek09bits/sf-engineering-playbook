# Contributing to the playbook

## Adding or changing a standard

1. Put one topic per file under `playbook/<area>/`. Keep it short and checkable: rules a reviewer can verify.
2. Start the file with frontmatter: `title`, `applies-to`, `triggers`, `last-reviewed` (YYYY-MM-DD).
3. Add a row to `playbook/INDEX.md`. Skills find standards only through that table.
4. If it changes a project-type preset, update `playbook/project-types/`.
5. Open a PR. Lasting deviations from earlier standards need an ADR in `docs/adr/`.

## Rules, not facts

A standard records **our rules and decisions** ("use a base component before a custom one", "no hardcoded
colours"). It does not copy **facts that change each release**: lists of components, their attributes and
events, styling hook names, limits, API versions, release features. Link to where the fact lives and let
the `playbook-lookup` skill fetch it. If you must name something as an example, the file's notice
("Rules, not facts") already tells readers to verify it.

Where a number is **our own choice** (a coverage target, a size ceiling), put it in `playbook/POLICY.md` and refer
to it by key. Where a number is **Salesforce's** (a limit, a timeout, a minimum), do not write it down: say it is
looked up live.


## Keeping standards current

- Each standard has `last-reviewed` in its frontmatter. Review every standard within `standard-review-months` (`playbook/POLICY.md`)
  and after each Salesforce release that affects it (three releases a year). Update the date only after
  checking the content against current Salesforce documentation.
- Version the playbook in `playbook/VERSION` and describe every change in `playbook/CHANGELOG.md`
  (major = removal or breaking rule, minor = new standard or rule, patch = wording and review dates).
- Projects that copied the playbook update with
  `scripts/repo/update-in-project.sh <target> [--apply]`. It shows a dry run first.
- Retire a standard by deleting the file, removing its `INDEX.md` row, and recording it in the changelog
  as a major change.

## Adding or changing a skill

Playbook skills live in `.claude/skills/playbook-*/SKILL.md`. Keep each focused on one stage and
keep the human approval stops. Salesforce platform skills are not copied here; they come from
`forcedotcom/sf-skills` via the plugin marketplace in `.claude/settings.json`.

## Reviewing

Standards should be verifiable, current for the supported API version, and not duplicate
platform skills. Remove rules that no one enforces.
