---
title: Release management
applies-to: [all]
triggers: [release, hotfix, rollback, versioning, deployment, change management]
last-reviewed: 2026-12-18
---

# Release management

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Versioning and cadence

- Use semantic versioning: `MAJOR.MINOR.PATCH`. Major for breaking or large changes, minor for features, patch for fixes. Tag every release (`v1.4.0`).
- Release on a regular cadence agreed with the business, with a freeze window before it. Avoid releases during critical business periods.
- Keep release notes per version: what changed, who is affected, required admin steps, known issues. Write them for the people who will receive them.

## Release steps

1. Release candidate on `main` passes CI and review (`principles/definition-of-done.md`).
2. Validate against the target: `sf project deploy validate` with the agreed test level; a validated deploy can be quick-deployed.
3. Deploy in the planned window; run a **post-deploy checklist** (smoke tests, permission checks, scheduled jobs, integration health).
4. Announce completion and any manual steps. Record the version, time and approver.

## Hotfix

- Branch from the release tag, fix narrowly, add a regression test, review, deploy, then merge back to `main`.
- Hotfixes follow the same checks but may use a shortened approval path agreed in advance.

## Rollback

- Metadata: redeploy the previous tag. This does not undo data changes or deleted metadata that held data.
- Decide before release which changes are **irreversible** (data migrations, field type changes, deletions) and plan a forward fix instead of a rollback for those.
- Keep a backup or export of affected data before risky releases.

## Managed packages

- Promote only tested versions (`delivery/branching-and-ci-cd.md`, `delivery/packaging-2gp.md`). A promoted version cannot be edited; ship fixes as new versions, using patch versions for fixes to a released minor version as described in the current packaging documentation.
- Publish upgrade notes for subscribers and keep older supported versions documented.
