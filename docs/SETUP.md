# Setup: getting the Salesforce standard skills (sf-skills)

This repo does **not** contain `forcedotcom/sf-skills`. Each developer gets it on their own machine.
Our `playbook-*` skills provide the process and standards; `sf-skills` provides the Salesforce platform
skills (Apex, Flow, LWC, metadata, deploy, packaging, and more).

## Option A: plugin marketplace (recommended)

`.claude/settings.json` already points Claude Code at `forcedotcom/sf-skills` and lists the plugins to enable.

1. Open this repo in Claude Code and accept the marketplace and plugin prompt.
2. If you were not prompted, run inside Claude Code:
   ```
   /plugin marketplace add forcedotcom/sf-skills
   /plugin install salesforce-development@salesforce
   ```
   Repeat the install line for each plugin listed under `enabledPlugins` in `.claude/settings.json`.
3. Check it worked: `/plugin` should list them, and asking for "generate an Apex service class"
   should use an installed Apex generation skill.

Update later with `/plugin marketplace update salesforce`.

## Option B: clone the repo yourself (offline, locked-down machines, other AI tools)

```
git clone https://github.com/forcedotcom/sf-skills ~/sf-skills
```

Then either:
- point your tool at `~/sf-skills/skills/` (Claude Code can load it as a local marketplace:
  `/plugin marketplace add ~/sf-skills`), or
- for other AI tools that support the open skills format: `npx skills add forcedotcom/sf-skills`.

Keep it current with `git -C ~/sf-skills pull`. Do not copy it into this repo.

## Salesforce CLI

Skills call the `sf` CLI. Install it (`npm install --global @salesforce/cli`), then authorise a Dev Hub:
`sf org login web -d -a devhub`, and pin it for this repo: `sf config set target-dev-hub=devhub`.
