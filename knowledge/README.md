# knowledge

Everything we know, in one place. Read the index of the part you need; do not read the whole folder.

| Folder | What it holds | Start here |
|---|---|---|
| `standards/` | **Our rules**: how we build (Apex, LWC, flows, data, integration, security, delivery), plus our own targets and presets | [`standards/INDEX.md`](standards/INDEX.md) (the map the skills search) |
| `clouds/` | **What each cloud is made of**: architecture, configuration, security, objects, integrations, discovery. Empty until built on demand | [`clouds/README.md`](clouds/README.md) (generated index) |
| `templates/` | **Blank starting points** the skills copy and fill in | [`templates/README.md`](templates/README.md) |

How they fit together: a project's requirements are matched to **clouds**; the **standards** say how to build it;
the **templates** give the shape of the documents and folders that come out.

Rules for this folder:
- Standards and clouds record rules and structure, not volatile Salesforce facts. Facts are looked up live
  (`playbook-lookup`). See `standards/INDEX.md` and `clouds/CONVENTIONS.md`.
- No client or project data. That belongs in `projects/<name>/`.
- The clouds index is generated (`node tools/sf-clouds-index.js --write`) and checked in CI. The standards index
  (`standards/INDEX.md`) is maintained **by hand**: add or update a row whenever you add or change a standard. There is no
  automated check for it yet.
