# Setup: the Salesforce standard skills (sf-skills)

Our `playbook-*` skills provide the process and the standards. The Salesforce platform skills (Apex, Flow, LWC,
metadata, deploy, packaging and more) come from the library `forcedotcom/sf-skills`, which is **not stored in this
repo**. Each project gets its own clone.

## How it works

1. The library is **cloned into the project** at `./sf-skills` and listed in `.gitignore`, so it is never committed.
2. `playbook-lookup` **searches that clone first** for any Salesforce fact (component attributes, hooks, how a platform
   skill works), by function, not by remembered names.
3. If the library has nothing on the topic, it **searches the web**. For facts about one org it asks the org.

## Get the clone

You usually do nothing. Two ways it happens:

- **The installer does it.** `tools/install-into-project.sh <project>` clones the library into `<project>/sf-skills`
  (shallow) and adds `/sf-skills/` to the project's `.gitignore`. Use `--no-clone` to skip, or
  `SF_SKILLS_REPO=<url or path>` to clone from somewhere else.
- **`playbook-lookup` does it** the first time it needs the library and cannot find one.

Or do it yourself from the project root:

```
git clone --depth 1 https://github.com/forcedotcom/sf-skills sf-skills
echo "/sf-skills/" >> .gitignore
```

Keep it current with `git -C sf-skills pull --ff-only` (the lookup does this on its own when the clone is behind and
has no local changes).

## Where the lookup looks for the clone

In this order, stopping at the first valid one: `./sf-skills`, the path in `SF_SKILLS_DIR` if you set it,
`../sf-skills`, `~/sf-skills`, then a shallow search nearby. A valid clone has `skills/` and
`.claude-plugin/marketplace.json`. One clone in a shared place (for example `~/sf-skills`) also works for every project.

## Using a platform skill from the clone

Skills inside the clone are not loaded automatically; Claude reads the skill's `SKILL.md` and follows it, which the
playbook skills do for you. If you would rather have them load and trigger by themselves, also install the same
library as plugins (optional; the marketplace is already configured in `.claude/settings.json`):

```
/plugin marketplace add forcedotcom/sf-skills
/plugin install salesforce-development@salesforce
```

Repeat the install line for each plugin listed under `enabledPlugins` in `.claude/settings.json`. Update later with
`/plugin marketplace update salesforce`.

## Salesforce CLI

Skills call the `sf` CLI. Install it (`npm install --global @salesforce/cli`), then authorise a Dev Hub:
`sf org login web -d -a devhub`, and pin it for this repo: `sf config set target-dev-hub=devhub`.
