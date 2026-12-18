---
title: Scratch orgs and environments
applies-to: [all]
triggers: [scratch org, sandbox, environment, dev hub]
last-reviewed: 2026-12-18
---

# Scratch orgs and environments

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

- Development happens in **scratch orgs** (or developer sandboxes where scratch orgs are not possible), never directly in production or shared sandboxes.
- The definition file `config/project-scratch-def.json` is version-controlled and kept minimal: only features and settings the project needs.
- Create: `sf org create scratch -f config/project-scratch-def.json -a dev -d -y 7`. Push: `sf project deploy start`. Pull changes made in the org: `sf project retrieve start`.
- Seed data through scripted, repeatable steps (`sf data import tree`, or an Apex seed script in `scripts/apex/`). No manual setup that is not documented in the README.
- Assign permission sets in a script after deploy (`sf org assign permset`), so developers test with realistic access, not as admin only.
- Environments: scratch (dev) → integration sandbox (merge) → UAT/full sandbox (release) → production.
- Do not commit `.sf/` or `.sfdx/` (they hold local org info). They are gitignored.
- Delete scratch orgs when done; they expire anyway.
