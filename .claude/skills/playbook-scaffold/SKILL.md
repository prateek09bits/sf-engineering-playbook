---
name: playbook-scaffold
description: Use to create a new project workspace under projects/ or to add the playbook into an existing SFDX repo. Creates the project folder with empty _playbook/ outputs from templates, or runs the install script that copies the playbook skills and standards into another project.
metadata:
  scope: system
---

# Playbook scaffold

## New project workspace

1. Ask for a project name if not given. Use lowercase-kebab-case (`acme-cpq`).
2. Create `projects/<name>/` and `projects/<name>/_playbook/`.
3. Copy the files from `knowledge/templates/structured-project/` into `_playbook/` unchanged.
4. Tell the user to drop requirement documents anywhere inside `projects/<name>/`, then run
   `playbook-intake`.

## Use the playbook in an existing SFDX repo

Run `tools/install-into-project.sh <path-to-target-repo>`. It copies `knowledge/standards/`,
`knowledge/templates/`, the `playbook-*` skills and the `.claude/settings.json` plugin config into the target
without touching its `force-app/`. If the user gave the target path, that is the go-ahead: run it and report what was copied and what was skipped.
Ask only if no target path was given.
It refuses to overwrite existing files unless `--force` is given.

## Rules

- Never write outside `projects/` and the explicit target path.
- Do not create `force-app/` metadata here.
