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

Open the repo in Claude Code. The Salesforce platform skills come from `forcedotcom/sf-skills`, cloned into
`./sf-skills` (gitignored). The installer clones it, and `playbook-lookup` clones it the first time it needs it. It
searches that library first and goes to the web only when the library has nothing. See [docs/SETUP.md](docs/SETUP.md).

## Start a project from requirements

1. Drop any requirement documents into `projects/<name>/`. Any file names, any format, any layout. The folder
   starts empty and is yours to fill.
2. Tell Claude: "Run playbook-intake for `<name>`." It reads everything, matches the requirements to clouds (building a
   `knowledge/clouds/` folder if one is missing), closes what it can itself, and continues into design and the build.
   It stops only for a blocking business decision, an exception to a standard, or an irreversible action.
3. "Run playbook-review" before each PR.

Need a current Salesforce fact (component attributes, a limit, an API version, a CLI flag)? Skills run
`playbook-lookup` on their own: it finds the live source each time. The playbook stores rules, and our own targets
are in `knowledge/standards/POLICY.md`.

Skills come in two kinds, kept apart: **system** skills (`playbook-*`, owned and updated by the playbook) and **user**
skills (any other name, made with `playbook-skill-create`, never overwritten). See [docs/SKILLS.md](docs/SKILLS.md).
Skills specific to one client or project are not kept in this repo; they live in that project's repo or in
`~/.claude/skills/`.

`projects/` contents are gitignored because client requirements are often confidential.

## Layout

| Path | Purpose |
|---|---|
| `sfdx-project.json`, `package.json`, `force-app/`, `config/` | The SFDX project |
| `knowledge/` | Everything we know ([`knowledge/README.md`](knowledge/README.md)). `standards/` (our rules; `INDEX.md` is the map, `POLICY.md` holds our targets), `clouds/` (per-cloud architecture, built on demand by `playbook-cloud-build`), `templates/` (`structured-project/` documents, cloud folders, skills, a downstream `CLAUDE.md`) |
| `projects/` | Empty. Requirements go here in any format; generated output goes to `_playbook/` inside each project |
| `tools/` | Our scripts: installer, updater, cloud index, skill checks ([`tools/README.md`](tools/README.md)) |
| `docs/` | Setup guide, skills guide, ADRs ([`docs/README.md`](docs/README.md)) |
| `.claude/` | `settings.json` (permissions, and the optional plugin marketplace) and the system skills (`playbook-*`) |
| `.github/` | CI, code owners, PR template, CONTRIBUTING |

## Use the playbook in another project

```
tools/install-into-project.sh /path/to/other-sfdx-repo
```

Copies `knowledge/standards/`, `knowledge/templates/`, the clouds conventions and the `playbook-*` skills. Cloud folders you have built are never touched. It skips existing files unless `--force`.

Later, pull in newer standards with a dry run first:

```
tools/update-in-project.sh /path/to/other-sfdx-repo           # shows what would change
tools/update-in-project.sh /path/to/other-sfdx-repo --apply   # applies it
```

The playbook version is in `knowledge/standards/VERSION`; changes are listed in `knowledge/standards/CHANGELOG.md`.

## Checks

These run in CI on every pull request. They are deterministic: no AI, no network.

```
npm run clouds:check   # cloud folders and their generated index
npm run skills:check   # every skill: name, description, scope, referenced files
```

## Contributing

See [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md).
