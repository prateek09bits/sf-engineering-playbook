---
name: playbook-cloud-build
description: Use when a project or user needs a Salesforce cloud or product area (Sales, Service, Marketing, CPQ and Revenue, Commerce, Financial Services, Health, Life Sciences, Insurance, Public Sector, Nonprofit, Education, Manufacturing, Consumer Goods, Data, Agentforce, or any other) and knowledge/clouds/ has no folder for it yet, or when asked to add, build or refresh a cloud profile. Builds a cloud folder under knowledge/clouds/ from the template using live sources, shaped by the user's choice of cloud and of native/unmanaged versus managed package, or as a generic profile when no specific cloud applies.
metadata:
  scope: system
---

# Playbook cloud build

`knowledge/clouds/` is built on demand. Nothing is pre-filled. This skill turns the user's choice into a cloud folder.

## 1. Check what exists

Read `knowledge/clouds/README.md` and list the folders. If a folder for this cloud and variant exists and
`last-reviewed` is within `standard-review-months` (`knowledge/standards/POLICY.md`), **reuse it; do not rebuild**. If it is
stale, or the user asked for a refresh, rebuild only the sections that need it.

## 2. Get the user's input

Infer it first from what you already have (requirement documents, the conversation, the project's org). Ask only
for what is still missing, in one short message:

1. **Which cloud or product area?** Or "none": a generic, platform-only scope.
2. **Native/unmanaged or managed package?**
   - `native`: the org's own, unmanaged objects and metadata.
   - `managed-package`: a namespaced managed package, either the cloud delivered as one or an ISV package built on it.
   - `both`.
3. **Is an org available to check?** Default to the project's target org; skip if none.

Several clouds may be requested. Build one folder per cloud.

## 3. Name it

- A specific cloud: kebab-case id (`sales-cloud`, `financial-services-cloud`). If the same cloud is needed in more than
  one variant with real differences, keep **one folder** and set `variant: both`, with native versus managed notes in
  each file.
- No specific cloud: `generic-<short-topic>` with `variant: generic`.

## 4. Research with live sources (do not ask the user)

Run `playbook-lookup` for each section. Look in this order: a local clone of `sf-skills` (find the skills that
match the cloud by their descriptions; their references hold the product's objects, configuration and security),
then the latest `sf-skills` on GitHub, then web search. Use the playbook standards that apply, and the
`sf` CLI for the org if one is available.

If an org is available, run **read-only** probes for the cloud's signals (see `discovery-and-audit.md`): which
objects exist, which package namespaces are installed, which licences are provisioned. Use them to confirm the cloud
and the variant (a namespace suggests a managed package, native objects suggest native).
**Read the result, not just the exit code:** an object is absent only on `NOT_FOUND`; any other failure means the
probe failed and is recorded as unknown. Org findings belong to the project
(`projects/<name>/_playbook/`), not to `knowledge/clouds/`.

## 5. Build the folder

1. Copy `knowledge/templates/cloud/` to `knowledge/clouds/<id>/`.
2. Replace every placeholder and fill every section of all seven files.
3. Follow `knowledge/clouds/CONVENTIONS.md`: record **structure and decisions**, name a few **anchors** (never full field or
   object lists), tell the reader how to enumerate the rest, and write `Verify:` against anything you are not sure
   of. Never invent a name; write "look up" and the source instead.
4. Set the frontmatter honestly: `variant`, `keywords` (words a requirement would use), `org-signals`,
   `sf-skills-keywords`, `standards` (real paths under `knowledge/standards/`), `related-clouds`, `confidence`, `last-reviewed`.
5. For a `managed-package` or `both` variant, add what is different: namespaced object and field names, packaging and
   upgrade constraints (`knowledge/standards/delivery/`), and how deployment differs.
6. Keep each file short (20 to 50 lines). Summarise sources; do not paste long passages from them.

## 6. Register and validate

Run `node tools/sf-clouds-index.js --write`, then `node tools/sf-clouds-index.js --check`. Fix every error before finishing. The index is generated
from the README frontmatter; do not edit it by hand.

## 7. Report

State which folder you built or refreshed, the variant, the confidence, the list of `Verify:` items, and which
sources you used. Mention if no org was available to confirm it.

## Rules

- **No client or project data in `knowledge/clouds/`.** Names, ids, requirements and org findings stay in the project folder.
- Never store a volatile fact (limit, price, release feature, exact field list). Link to where it is found, and let
  `playbook-lookup` fetch it.
- Do not guess product names or object names. Unknown means `Verify:`.
- Org access is **read-only**. Never deploy, create or change anything while probing.
