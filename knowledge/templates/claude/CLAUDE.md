# <Project name>

Salesforce project. Engineering standards come from the SF Engineering Playbook, copied into
`knowledge/standards/`. Platform skills come from `forcedotcom/sf-skills`, cloned into `./sf-skills` (gitignored).

## Workflow

1. Requirements supplied: `playbook-intake`. It closes what it can itself and continues into design.
2. `playbook-design` (runs automatically when nothing is blocking), then the build.
3. Build with the sf-skills platform skills (installed, or read from `./sf-skills`), following `STANDARDS.md`.
4. `playbook-review` before every PR.
5. Any current Salesforce fact (component attributes, limits, API versions, CLI flags): `playbook-lookup`.
   The playbook stores rules, not facts. Our own targets are in `knowledge/standards/POLICY.md`.

## Rules

- Load only the playbook files relevant to the task, via `knowledge/standards/INDEX.md`.
- Do not edit the user's requirement documents. Write only to `_playbook/`.
- Do not invent business rules. Ask only about blocking ambiguity; resolve the rest with a recorded default.
- Work autonomously. Stop only for a blocking decision, an exception to a standard, an irreversible or outward
  action (production deploy, deleting data, pushing), or the same step failing twice.
- `force-app/` contains only deployable metadata.

## Project facts
- Type: <managed-package | internal-org | integration | experience-cloud>
- Namespace: <none | name>
- Dev Hub alias: <alias>
