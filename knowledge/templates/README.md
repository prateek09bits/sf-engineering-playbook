# templates

Blank starting points. Skills copy these and fill them in; you rarely edit them directly.

| Folder | What it is | Used by |
|---|---|---|
| `structured-project/` | The six documents a project produces: `SCOPE`, `STANDARDS`, `GAPS`, `DESIGN`, `CHECKLIST`, `BUILD-PLAN`. Copied into `projects/<name>/_playbook/` | `playbook-intake`, `playbook-design`, `playbook-scaffold` |
| `cloud/` | The seven-file cloud folder: README (index entry), architecture, configuration, security and permissions, objects and fields, integrations and automation, discovery and audit | `playbook-cloud-build` |
| `skill/` | A `SKILL.md` skeleton following our authoring rules (defaults to a user skill) | `playbook-skill-create` |
| `claude/` | The `CLAUDE.md` a downstream project starts from | `tools/install-into-project.sh` |

`structured-project/` is not the same as the top-level `projects/` folder. `projects/` is the empty workspace where
users drop requirements; `structured-project/` holds the blank forms that get filled in about them.
