# sf-engineering-playbook

Reusable Salesforce engineering standards, best practices, architecture patterns, and AI-ready skills
for building secure, scalable, and maintainable Salesforce solutions.

The repo root is a standard SFDX project, so the Salesforce CLI, VS Code and CI work unchanged. The
playbook and Claude skills sit alongside it.

## Quick start

```
npm install
sf org login web -d -a devhub
sf org create scratch -f config/project-scratch-def.json -a dev -d
sf project deploy start -o dev
```

Open the repo in Claude Code. On first run it offers the `salesforce` plugin marketplace
(`forcedotcom/sf-skills`) configured in `.claude/settings.json`. Accept it. `sf-skills` is not stored in
this repo; see [docs/SETUP.md](docs/SETUP.md) for the install steps and the manual clone option.

## Start a project from requirements

1. Create `projects/<name>/` (or ask Claude to run `playbook-scaffold`).
2. Drop any requirement documents in it: BRD, stories, specs, notes, spreadsheets, PDFs, any layout.
3. Tell Claude: "Run playbook-intake for `<name>`." It writes `_playbook/SCOPE.md`, `STANDARDS.md`
   and `GAPS.md`, then stops. Answer the gaps.
4. "Run playbook-design." It writes `DESIGN.md`, `CHECKLIST.md`, `BUILD-PLAN.md`, then stops. Approve.
5. Build with the sf-skills platform skills, following the listed standards.
6. "Run playbook-review" before each PR.

`projects/` contents are gitignored because client requirements are often confidential.

## Layout

| Path | Purpose |
|---|---|
| `sfdx-project.json`, `force-app/`, `config/`, `scripts/apex`, `scripts/soql` | The SFDX project |
| `playbook/` | Standards by area; `INDEX.md` is the map the skills search |
| `.claude/skills/playbook-*` | Intake, design, review and scaffold skills |
| `.claude/settings.json` | Plugin marketplace, enabled plugins, permissions |
| `templates/` | Project document templates and a `CLAUDE.md` for downstream repos |
| `projects/` | Your requirement docs, plus generated `_playbook/` output |
| `scripts/repo/` | Repo helpers, including `install-into-project.sh` |
| `docs/` | Contributing guide and ADRs |

## Use the playbook in another project

```
scripts/repo/install-into-project.sh /path/to/other-sfdx-repo
```

Copies `playbook/`, `templates/` and the `playbook-*` skills. It skips existing files unless `--force`.

Later, pull in newer standards with a dry run first:

```
scripts/repo/update-in-project.sh /path/to/other-sfdx-repo           # shows what would change
scripts/repo/update-in-project.sh /path/to/other-sfdx-repo --apply   # applies it
```

The playbook version is in `playbook/VERSION`; changes are listed in `playbook/CHANGELOG.md`.

## Contributing

See [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).
