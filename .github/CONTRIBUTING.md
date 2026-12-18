# Contributing to the playbook

## Adding or changing a standard

1. Put one topic per file under `knowledge/standards/<area>/`. Keep it short and checkable: rules a reviewer can verify.
2. Start the file with frontmatter: `title`, `applies-to`, `triggers`, `last-reviewed` (YYYY-MM-DD).
3. Add a row to `knowledge/standards/INDEX.md`. Skills find standards only through that table.
4. If it changes a project-type preset, update `knowledge/standards/presets/`.
5. Open a PR. Lasting deviations from earlier standards need an ADR in `docs/adr/`.

## Rules, not facts

A standard records **our rules and decisions** ("use a base component before a custom one", "no hardcoded
colours"). It does not copy **facts that change each release**: lists of components, their attributes and
events, styling hook names, limits, API versions, release features. Link to where the fact lives and let
the `playbook-lookup` skill fetch it. If you must name something as an example, the file's notice
("Rules, not facts") already tells readers to verify it.

Where a number is **our own choice** (a coverage target, a size ceiling), put it in `knowledge/standards/POLICY.md` and refer
to it by key. Where a number is **Salesforce's** (a limit, a timeout, a minimum), do not write it down: say it is
looked up live.


## Keeping standards current

- Each standard has `last-reviewed` in its frontmatter. Review every standard within `standard-review-months` (`knowledge/standards/POLICY.md`)
  and after each Salesforce release that affects it (three releases a year). Update the date only after
  checking the content against current Salesforce documentation.
- Version the playbook in `knowledge/standards/VERSION` and describe every change in `knowledge/standards/CHANGELOG.md`
  (major = removal or breaking rule, minor = new standard or rule, patch = wording and review dates).
- Projects that copied the playbook update with
  `tools/update-in-project.sh <target> [--apply]`. It shows a dry run first.
- Retire a standard by deleting the file, removing its `INDEX.md` row, and recording it in the changelog
  as a major change.

## Adding or changing a skill

Use `playbook-skill-create`; do not hand-write skills. It builds from `knowledge/templates/skill/`, validates the result
and tests its triggers. See [docs/SKILLS.md](../docs/SKILLS.md) for the two kinds:

- **System skills** (`playbook-*`, `metadata.scope: system`) belong to the playbook. Adding or changing one needs a
  changelog entry and a version bump.
- **User skills** (any other name, `metadata.scope: user`) belong to a project or a person and are not part of the playbook.

Skills work autonomously: they stop only for a blocking business decision, an exception to a standard, an irreversible
or outward action, or the same step failing twice. Salesforce platform skills are not copied here; they come from
`forcedotcom/sf-skills`, cloned into each project (`./sf-skills`, gitignored). See [docs/SETUP.md](../docs/SETUP.md).

## Adding a cloud

Use `playbook-cloud-build`. It builds `knowledge/clouds/<cloud-id>/` from `knowledge/templates/cloud/` using live
sources, then regenerates the index. Cloud folders record structure and decisions, never client data or volatile facts
(`knowledge/clouds/CONVENTIONS.md`).

## Before you open a pull request

```
npm run clouds:check   # cloud folders and their index
npm run skills:check   # skills
```

If you added or changed a standard, also update its row in `knowledge/standards/INDEX.md` (maintained by hand), set
`last-reviewed`, and add a changelog entry.

## Reviewing

Standards should be verifiable, current for the supported API version, and not duplicate
platform skills. Remove rules that no one enforces.
