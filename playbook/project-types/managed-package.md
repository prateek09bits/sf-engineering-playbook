---
title: Project type - managed package (ISV / AppExchange)
applies-to: [managed-package]
triggers: [managed package, ISV, AppExchange, namespace, 2GP]
last-reviewed: 2026-12-18
---

# Managed package project

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `playbook/POLICY.md`.

## Standards that always apply

`principles/*`, `managed-package/packaging-2gp.md`, `managed-package/upgrade-safe-changes.md`,
`security/crud-fls-sharing.md`, `security/secrets-and-appexchange-review.md`, `apex/*`, `testing/*`,
`devops/*`, `data-model/objects-fields-sharing.md`. Add `lwc/*` and `flows/*` when used, and
`data-model/reporting-and-analytics.md` (packaged reports behave differently on upgrade) and
`data-model/data-migration.md` when subscribers import data.

## Questions to answer before design

1. Namespace: registered and linked to the Dev Hub? Name agreed?
2. Which editions and Salesforce clouds must the package install into? Any required dependencies?
3. What is the public (`global`) API, if any? Who consumes it?
4. Licensing: managed with LMA, feature parameters, trial behaviour?
5. Will it go through AppExchange security review? Target date?
6. Supported API versions and minimum Salesforce release.
7. Upgrade expectations: how are subscribers migrated across major versions?
8. Subscriber configuration points: custom metadata, custom settings, permission sets?
9. Data residency, encryption (Shield) and compliance needs.
10. Single package or multi-package with dependencies?

## Design must include

Namespace and package structure, global API surface, upgrade-safety review, install and post-install
behaviour, permission set model, test strategy for install and upgrade.
