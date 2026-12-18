# Clouds conventions

`knowledge/clouds/` holds one folder per Salesforce cloud or product area. Each folder explains how that cloud is
built: its architecture, configuration, security and permissions, objects and fields, integrations, and how to
discover requirements and audit an org for it. The playbook (`knowledge/standards/`) holds our **rules**; this folder holds
**what each cloud is made of**.

## Layout

```
knowledge/clouds/
  README.md                 Index of every cloud (generated from each cloud's README frontmatter)
  CONVENTIONS.md            This file
  <cloud-id>/               kebab-case, e.g. sales-cloud
    README.md               Frontmatter (the index entry) + overview + file list
    architecture.md
    configuration.md
    security-and-permissions.md
    objects-and-fields.md
    integrations-and-automation.md
    discovery-and-audit.md
```

The template to copy lives in `knowledge/templates/cloud/`.

## The one rule: structure and decisions, not volatile facts

Salesforce renames products, adds objects and changes licences every release. So:

- **Write what lasts:** the layers of the cloud, how the parts relate, the decisions a project must make, the
  questions to ask, what to check in an org, common mistakes.
- **Do not copy what changes:** full field lists, complete object lists, limits, prices, release features, exact
  Setup menu paths. Name a few *anchors* and say **how to enumerate the rest from the org or the live library**
  (`sf sobject describe -s <Object>`, `sf org list metadata-types`, the `sf-skills` clone, `playbook-lookup`).
- **Mark anything you are not sure of with `Verify:`** and say how to verify it. Never invent a name. If you do not
  know, write "look up" and the source. Set `confidence` in the README honestly.
- **No client or project data.** Nothing from a real engagement goes in here. Project material stays in
  `projects/<name>/`.

## README frontmatter (this is what the index and the skills read)

| Key | Meaning |
|---|---|
| `id` | Folder name, kebab-case |
| `title` | Human name of the cloud or area |
| `variant` | What the user is working with: `native` (the org's own, unmanaged objects and metadata), `managed-package` (a namespaced managed package, either the cloud delivered as one or an ISV package built on it), `both`, or `generic` (no specific cloud; a platform-level profile built from the user's input) |
| `products` | Products and editions it covers |
| `keywords` | Words that appear in requirements and point to this cloud (used to match requirements) |
| `org-signals` | Probes that suggest the cloud is present in an org: `object:<ApiName>`, `namespace:<prefix>`, `metadata-type:<Name>`, `license:<Name>`. Absence is **not** proof. |
| `sf-skills-keywords` | Words to find the matching skills in the `sf-skills` library |
| `standards` | Playbook standards that usually apply (paths under `knowledge/standards/`) |
| `related-clouds` | Other folders in `knowledge/clouds/` that commonly go with it |
| `confidence` | `high`, `medium` or `low`: how sure the author is of the content |
| `last-reviewed` | `YYYY-MM-DD` |

## Each file

Keep every file short (aim for 20 to 50 lines), use the section headings from `knowledge/templates/cloud/`, and prefer tables and
lists. If a section does not apply, say so in one line instead of deleting it.

## Built on demand, from the user's input

No cloud folder exists until someone needs it. When a project or a user names a cloud (or says there is no
specific cloud), the `playbook-cloud-build` skill builds `knowledge/clouds/<cloud-id>/` from `knowledge/templates/cloud/`, shaped by the
user's choice: which cloud, and whether the work is on native/unmanaged metadata, a managed package, or both.
A `generic` build covers a platform-only scope with no specific cloud.

Then regenerate the index: `node tools/sf-clouds-index.js --write` (`npm run clouds:index` in this repo). Do not edit `knowledge/clouds/README.md` by hand between its markers.
Org audit results belong to the project (`projects/<name>/_playbook/`), not here.
