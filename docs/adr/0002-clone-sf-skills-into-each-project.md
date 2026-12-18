# ADR 0002: Clone sf-skills into each project and search it first

Status: accepted. Supersedes [ADR 0001](0001-sf-skills-via-plugin-marketplace.md).

## Context
ADR 0001 consumed `forcedotcom/sf-skills` through the plugin marketplace. In practice we want the library available
the same way in every project, readable offline, and searchable by `playbook-lookup`, without asking each developer to
install a set of plugins. The library is large (about 275 skills) and changes often, so it must not be copied into
our own repo.

## Decision
- The library is **cloned into each project** at `./sf-skills` (shallow) and listed in `.gitignore`. The installer
  clones it; `playbook-lookup` clones it if it is missing.
- `playbook-lookup` **searches the clone first**, by function and not by remembered skill names. If the library has
  nothing on the topic it **searches the web**. For facts about one org it asks the org.
- For SLDS questions it also uses the Lightning Design System site. That site is JavaScript-rendered and cannot be
  fetched, so it is reached through web search or a page the user pastes.
- The plugin marketplace stays configured in `.claude/settings.json` as an **optional** extra.

## Consequences
- Platform skills in the clone do not load or trigger on their own; Claude reads their `SKILL.md` and follows it.
  Installing the plugins as well restores automatic triggering.
- Works offline once cloned. The clone is brought up to date with a fast-forward pull when it has no local changes.
- The clone must never be committed. The installer and the repo `.gitignore` enforce this.
- If cloning is impossible (offline, no access), the lookup reads the library from GitHub, then the web.
