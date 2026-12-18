# ADR 0001: Consume sf-skills through the plugin marketplace

Status: superseded by [ADR 0002](0002-clone-sf-skills-into-each-project.md)

## Context
`forcedotcom/sf-skills` is a plugin marketplace with about 275 skills, updated frequently, and
renames or removals are expected. Claude Code finds project skills only one folder deep under
`.claude/skills/`, so copying the repo in would not work as-is and would go stale.

## Decision
Register the repo as the `salesforce` marketplace in `.claude/settings.json` and enable a curated set
of plugins. Our own `playbook-*` skills live in `.claude/skills/`. We do not vendor upstream skills.

## Consequences
- Developers receive upstream updates without a sync step. Upstream breaking changes can reach us; pin
  or review plugin versions when that matters.
- Enabled plugins are a reviewed list. Add plugins in `.claude/settings.json` by PR.
- Offline or locked-down environments need the marketplace mirrored or the skills installed by hand.
