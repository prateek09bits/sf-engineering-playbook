---
title: Documentation
applies-to: [all]
triggers: [documentation, readme, runbook, adr, comment, handover]
last-reviewed: 2026-12-18
---

# Documentation

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

Write the least documentation that lets the next person work safely. Keep it next to the code and review it with the code.

| Document | When | Where |
|---|---|---|
| README | Every repo and package | Repo root: purpose, setup, commands, how to deploy and test |
| ADR (architecture decision record) | A decision that is costly to reverse or breaks a standard | `docs/adr/NNNN-title.md`: context, decision, consequences |
| Runbook | Anything that can fail in production: integrations, jobs, migrations | `docs/runbooks/`: symptoms, checks, fix, owner, escalation |
| PR description | Every pull request | What and why, linked requirement or ticket, how it was tested, risks |
| Design (`DESIGN.md`) | Every project | Project `_playbook/` folder, approved before build |
| Release notes | Every release | See `delivery/release-management.md` |

## Code and metadata

- Apex: a class header (purpose, owner) and ApexDoc on public and global methods. Comment the *why*; the code shows the *what*.
- Metadata: fill the **Description** on every custom object, field, flow, permission set and validation rule. Descriptions are free and are the only documentation admins will see.
- Remove or fix documentation that is wrong. Stale docs are worse than none.

## Handover

A project is handed over only with: README, design, runbooks, list of integrations and credentials locations (not the secrets), permission set map, and open issues.
