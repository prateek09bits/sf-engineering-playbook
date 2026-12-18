---
title: Second-generation managed packaging
applies-to: [managed-package]
triggers: [package, namespace, 2GP, ISV, AppExchange, version]
last-reviewed: 2026-12-18
---

# Second-generation managed packaging (2GP)

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

- Source is the source of truth. Develop in scratch orgs created from the Dev Hub; do not develop in a packaging org.
- **Namespace** is registered once, linked to the Dev Hub, and is permanent. Decide it with the business before the first package version. Set it in `sfdx-project.json`.
- `sfdx-project.json` `packageDirectories` define the package: `package`, `versionName`, `versionNumber` (`MAJOR.MINOR.PATCH.NEXT`), `default`, `path`, and `dependencies` for other packages. Reference packages by alias in `packageAliases`.
- Create the package once (`sf package create --package-type Managed --path force-app --name <name>`) from a project whose `sfdx-project.json` carries the registered namespace, then create versions (`sf package version create -p <alias> -x -w 30`).
- Use `--code-coverage` on version creation; a version must meet the platform's minimum coverage to be promoted (look up the current minimum). Our target is higher (`apex-coverage-target` in `knowledge/standards/POLICY.md`).
- **Promote** (`sf package version promote`) only after install and upgrade testing. Promoted versions are immutable.
- Test **installs and upgrades** from the previous released version in a clean org before promoting. Include a test that upgrades with real-looking data.
- Use **unlocked packages or unpackaged metadata** only for non-ISV or org-specific content; they do not mix inside one managed package directory.
- Multi-package projects: keep dependency direction acyclic, one package per directory, shared code in a base package.
- Use feature parameters and custom permissions to gate features and licensing rather than branching code.
- Use `sf package version report` and release notes; keep a changelog per version.
- Build in CI: create a version per merge to `main` (beta), promote deliberately.
