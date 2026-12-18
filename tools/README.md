# tools

Our scripts. They use only Node and Bash, make no network calls, and involve no AI: the same input always gives
the same output.

| Tool | What it does | Usage |
|---|---|---|
| `skills-check.js` | Validates every skill: name matches folder, description limits, scope (`system` or `user`), prefix rules, referenced files exist. `--list` groups skills by scope | `node tools/skills-check.js [dir] [--list]` (`npm run skills:check`) |
| `sf-clouds-index.js` | Validates the cloud folders in `knowledge/clouds/` and generates their index | `node tools/sf-clouds-index.js --write \| --check` (`npm run clouds:index`, `npm run clouds:check`) |
| `install-into-project.sh` | Copies the playbook into another SFDX project: standards, templates, the two tools above, the `playbook-*` skills. Never replaces cloud folders or user skills the project already has | `tools/install-into-project.sh <project> [--force]` |
| `update-in-project.sh` | Brings a project's copy up to date. Dry run by default | `tools/update-in-project.sh <project> [--apply]` |

CI runs both checks on every pull request (`.github/workflows/validate.yml`).
