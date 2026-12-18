---
name: playbook-lookup
description: Use when the user needs a current Salesforce fact instead of one of our rules - a Lightning base component's properties, events, methods or slots; which component, SLDS styling hook or platform module fits a job; a governor limit, timeout, API version, retention period or minimum coverage; the syntax of an sf CLI command; what a release changed. Finds the live source at run time (installed sf-skills, the latest sf-skills on GitHub, web search, or the org itself) and returns the answer with its source. Never answers from memory or from a number stored in the playbook.
---

# Playbook lookup

The playbook holds **our rules** (`playbook/*`) and **our own targets** (`playbook/POLICY.md`). It holds no
Salesforce facts. Names, attributes, limits, versions, retention windows and CLI flags change each release,
so find them when asked. Do not rely on a skill name, URL or number remembered from an earlier run: discover
the source each time.

## Steps

1. **Classify the need.**
   (a) a base component's API, or which component fits a job; (b) platform behaviour, a limit, a timeout,
   a retention period, a minimum; (c) an SLDS hook or design guidance; (d) `sf` CLI syntax;
   (e) a fact about one specific org (API version, enabled features, installed packages, its own limits).

2. **Find the source, in this order. Say which you used.**

   **Installed `sf-skills` (preferred; offline, matches what is installed).**
   List the skills available in this session and pick by function, not by remembered name: one about Lightning
   base components, Lightning Data Service, SLDS, LWC security, and so on. Invoke it, then use the base
   directory shown when it loads to open its `references/`.

   **Latest `sf-skills` on GitHub (when none is installed, or you need the newest).**
   - List the skills: `https://api.github.com/repos/forcedotcom/sf-skills/contents/skills` (JSON of folder names).
     Pick by function. If the listing fails, read `.claude-plugin/marketplace.json` in the same repo.
   - List that skill's `references/` the same way (`.../contents/skills/<skill>/references`) and fetch a file
     from its `download_url`. Unauthenticated GitHub calls are rate limited; if refused, say so.
   - **Large reference files: extract, do not read everything.** Open the first lines to see how blocks are
     delimited, then pull out only the block you need with `awk`, `grep -A` or `sed -n`. For example, if the file
     is a list of per-component blocks, split on its block delimiter and keep the block whose tag name matches.

   **Web search (platform behaviour, limits, release notes).**
   `developer.salesforce.com` documentation pages return **403 to automated fetches**, so do not rely on fetching
   them. Use search results, then confirm against the org (below) where a value can be read from it. If the answer
   matters and cannot be confirmed, ask the user to paste the page.

   **The org itself (best source for anything org-specific, and for values the org can report).**
   - Per-transaction governor limits: run anonymous Apex that prints the `Limits.getLimit...()` values
     (`sf apex run --file <script>`).
   - Org API version and connection: `sf org display`.
   - Metadata types, installed packages, org limits: the `sf` CLI. List commands with `sf --help` and check
     flags with `sf <command> --help`; never write a flag from memory.

3. **Answer for the user's need, not a dump.** Give the short recommendation, the few attributes, events,
   limits or flags that matter, an example if useful, and the matching playbook rule (`playbook/...`).

4. **Cite the source** (skill or URL, command run) and the version, release or org it applies to. If you could
   only answer from memory, say it is **unverified**.

## Rules

- Never answer a Salesforce fact from memory, and never copy a fetched fact into `playbook/`. If a project needs
  it recorded, put it in `projects/<name>/_playbook/LOOKUPS.md` with its source and date.
- Where a playbook rule and the fetched fact disagree, report both and say which is current. Propose a playbook
  update; do not silently follow either.
- Our own targets (coverage, pull-request size, debounce delay, review period) come from `playbook/POLICY.md`,
  not from a lookup.
- If every source fails, say so and what you tried. Do not guess.
