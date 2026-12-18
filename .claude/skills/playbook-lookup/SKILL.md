---
name: playbook-lookup
description: Use when the user needs a current Salesforce fact instead of one of our rules - a Lightning base component's properties, events, methods or slots; which component, SLDS styling hook or platform module fits a job; a governor limit, timeout, API version, retention period or minimum coverage; the syntax of an sf CLI command; what a release changed. Run this yourself, without being asked, whenever any other skill or task needs such a fact. Looks in the sf-skills library cloned in the project first (cloning it if missing), then searches the web (including the Lightning Design System site) when the library has nothing, and uses the org itself for org-specific facts. Returns the answer with its source. Never answers from memory or from a number stored in the playbook.
metadata:
  scope: system
---

# Playbook lookup

The playbook holds **our rules** (`knowledge/standards/*`) and **our own targets** (`knowledge/standards/POLICY.md`). It holds no
Salesforce facts. Names, attributes, limits, versions, retention windows and CLI flags change each release, so find
them when needed. Do not rely on a skill name, URL or number remembered from an earlier run.

**The model:** the `sf-skills` library is cloned into the project (`./sf-skills`, gitignored) and is searched first.
If the library has nothing on the topic, search the web. For facts about one specific org, ask the org.

## Steps

1. **Classify the need.**
   (a) a base component's API, or which component fits a job; (b) platform behaviour, a limit, a timeout, a
   retention period, a minimum; (c) an SLDS hook or design guidance; (d) `sf` CLI syntax; (e) a fact about one
   specific org (API version, enabled features, installed packages, its own limits). For (e) go straight to step 4.

2. **Search the library.** Say which source you used.

   **a. Find the clone.** Do not ask where it is. A valid clone has `skills/` and `.claude-plugin/marketplace.json`.
   Check in this order and stop at the first hit: `./sf-skills` (the project's own clone, the standard place); the path
   in `SF_SKILLS_DIR` if set; `../sf-skills`; `~/sf-skills`; then a shallow search of the project and home folders for a
   directory named `sf-skills` (a few levels deep, skipping `node_modules` and `.git`).

   **b. If there is none, clone it yourself.** Run `git clone --depth 1 https://github.com/forcedotcom/sf-skills sf-skills`
   in the project root, then make sure `/sf-skills/` is in the project's `.gitignore` (add it if not). If the clone
   fails (offline, no access), read the library straight from GitHub instead: list
   `https://api.github.com/repos/forcedotcom/sf-skills/contents/skills`, pick by function, and fetch files from their
   `download_url`. Unauthenticated GitHub calls are rate limited; say so if refused.

   **c. Search it by function, not by remembered name.**
   - Find the relevant skill: `grep -ril "<keyword>" <clone>/skills/*/SKILL.md`. Try two or three keyword variants and
     synonyms before deciding there is nothing.
   - Read that skill's `SKILL.md` and its `references/`. To search everything: `grep -rIl "<term>" <clone>/skills`.
   - If the same skills are also installed as plugins in this session, either copy is fine; prefer the one at hand.
   - **Large reference files: extract, do not read everything.** Open the first lines to see how blocks are delimited,
     then pull out only the block you need with `awk`, `grep -A` or `sed -n`.
   - Keep the clone current when it is cheap: if it is a git repo with no local changes, `git -C <dir> fetch`, and if it
     is behind, `git -C <dir> pull --ff-only`. If it has local changes, leave it and say it may be out of date.

3. **If the library has nothing, search the web.**
   "Nothing" means no skill description or reference matched after the keyword variants above. Search for the topic
   (platform behaviour, limits, release notes, documentation). `developer.salesforce.com` pages return **403 to
   automated fetches**, so rely on search results and other pages, not on fetching those. Where the value can be read
   from the org, confirm it there (step 4). Say clearly that the answer came from the web, not the library. If it
   matters and cannot be confirmed, ask the user to paste the page.

   **SLDS and LWC design questions** (styling hooks, utilities, component blueprints, icons, accessibility guidance):
   1. The library first. The design-systems skills in `sf-skills` carry machine-readable styling hooks and component
      blueprints; find them by function as in step 2.
   2. Then the Lightning Design System site, https://www.lightningdesignsystem.com/ , the authoritative SLDS
      documentation. It is rendered by JavaScript, so a plain fetch returns only its title and no content. Reach it
      through web search results, or ask the user to paste the page. Do not pretend you read a page you could not load.
   3. To check code against SLDS 2 rules, run the SLDS linter where the project allows it
      (`npx @salesforce-ux/slds-linter@latest lint .`); its repository `salesforce-ux/slds-linter` lists the rules. The
      `salesforce-ux/design-system` repository is archived and describes SLDS 1, so do not treat it as current.

4. **The org itself** (the best source for anything org-specific, and for values the org can report).
   - Per-transaction governor limits: run anonymous Apex that prints the `Limits.getLimit...()` values
     (`sf apex run --file <script>`).
   - Org API version and connection: `sf org display`.
   - Metadata types, installed packages, org limits: the `sf` CLI. List commands with `sf --help` and check flags with
     `sf <command> --help`; never write a flag from memory.
   - Read the result, not just the exit code: an object is absent only on `NOT_FOUND`; any other failure means the
     probe failed.

5. **Answer for the user's need, not a dump.** Give the short recommendation, the few attributes, events, limits or
   flags that matter, an example if useful, and the matching playbook rule (`knowledge/standards/...`).

6. **Cite the source:** library skill and file, or the web page, or the command run, and the version, release or org it
   applies to. If you could only answer from memory, say it is **unverified**.

## Run it on your own

- Do not ask permission and do not wait to be asked. If a step needs a Salesforce fact, look it up.
- Check `projects/<name>/_playbook/LOOKUPS.md` first (when a project is open); reuse a recent entry for the same fact.
  Write each new result there with its source and date, so the same fact is not fetched twice.
- Go through the sources in order and stop at the first reliable answer. Ask the user only if every source fails
  **and** the answer would change the work.

## Rules

- Never answer a Salesforce fact from memory, and never copy a fetched fact into `knowledge/standards/`. If a project
  needs it recorded, put it in `projects/<name>/_playbook/LOOKUPS.md` with its source and date.
- Where a playbook rule and the fetched fact disagree, report both and say which is current. Propose a playbook
  update; do not silently follow either.
- Our own targets (coverage, pull-request size, debounce delay, review period) come from `knowledge/standards/POLICY.md`,
  not from a lookup.
- Never commit the clone. It must stay in `.gitignore`.
- If every source fails, say so and what you tried. Do not guess.
