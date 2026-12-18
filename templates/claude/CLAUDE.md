# <Project name>

Salesforce project. Engineering standards come from the SF Engineering Playbook, copied into
`playbook/`. Platform skills come from the `salesforce` plugin marketplace (see `.claude/settings.json`).

## Workflow

1. Requirements supplied: `playbook-intake`, then answer `GAPS.md`.
2. `playbook-design`, then approve `DESIGN.md` and `BUILD-PLAN.md`.
3. Build with the sf-skills platform skills, following `STANDARDS.md`.
4. `playbook-review` before every PR.

## Rules

- Load only the playbook files relevant to the task, via `playbook/INDEX.md`.
- Do not edit the user's requirement documents. Write only to `_playbook/`.
- Do not invent business rules. Add questions to `GAPS.md`.
- `force-app/` contains only deployable metadata.

## Project facts
- Type: <managed-package | internal-org | integration | experience-cloud>
- Namespace: <none | name>
- Dev Hub alias: <alias>
