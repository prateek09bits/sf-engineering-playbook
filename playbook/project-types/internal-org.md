---
title: Project type - internal org implementation
applies-to: [internal-org]
triggers: [internal, org implementation, sales cloud, service cloud, customisation]
last-reviewed: 2026-12-18
---

# Internal org project

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `playbook/POLICY.md`.

## Standards that always apply

`principles/*`, `data-model/objects-fields-sharing.md`, `flows/*`, `apex/*`, `lwc/*` (if UI),
`security/crud-fls-sharing.md`, `testing/*`, `devops/*`, `data-model/reporting-and-analytics.md`.
Add `data-model/data-migration.md` when data is loaded, and the product-area standards
(`agentforce/`, `omnistudio/`, `field-service/`) when those products are in scope.

## Questions to answer before design

1. Which clouds and existing customisations are in the org? Is there an existing trigger framework or logger to reuse?
2. Who maintains it: admins (favour Flow) or developers (favour Apex)?
3. Existing sharing model, roles, permission set strategy?
4. Data volumes and any large data skew (object counts, owner/parent skew)?
5. Environments available: sandboxes, scratch orgs, release cadence?
6. Integrations with other internal systems?
7. Reporting and dashboard needs?
8. Data migration: sources, cleansing, owner, cutover plan?
9. Governance: change approval, release windows, rollback expectations?

## Design must include

Reuse of existing org assets, Flow vs Apex decisions per requirement, permission set mapping, data
migration plan, deployment path across environments.
