---
title: Flow vs Apex decision
applies-to: [flow, apex]
triggers: [automation, process, approval, record-triggered flow]
last-reviewed: 2026-12-18
---

# Flow vs Apex

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

Default to declarative, move to code when a trigger below applies.

| Use Flow when | Use Apex when |
|---|---|
| Admins will maintain it | Logic is complex, algorithmic or deeply recursive |
| Simple field updates, record create/update, notifications | Volume is high (large bulk, data loads) and performance matters |
| Guided UI for users (Screen Flow) | Needs fine transaction control, savepoints, or complex error handling |
| Fast to change, low risk | Needs unit-testable logic with many branches |
| Approvals via Flow Orchestrator or approval processes | Callouts needing custom auth, retries or response parsing |
| | Managed package logic that must be hidden or upgrade-safe |

## Rules

- **One record-triggered automation per object per trigger point** where possible: one before-save flow and one after-save flow per object, with entry conditions routing to subflows. Avoid piling many flows on one object.
- Do not mix Flow and Apex trigger logic for the same business rule. If both exist on an object, record the order of execution in `DESIGN.md`.
- Use before-save Flows for same-record field updates (no DML cost). Use after-save for related records and side effects.
- Invoke Apex from Flow through `@InvocableMethod` with bulk-safe signatures. The invocable calls a service.
- Managed packages: Flows in a package have upgrade limits; prefer Apex or confirm the Flow's packaging behaviour for the version in use.
- Retire process builders and workflow rules; do not build new ones.
