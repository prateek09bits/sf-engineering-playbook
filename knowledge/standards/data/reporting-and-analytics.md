---
title: Reporting and analytics
applies-to: [data-model, internal-org, managed-package]
triggers: [report, dashboard, analytics, kpi, crm analytics, tableau]
last-reviewed: 2026-12-18
---

# Reporting and analytics

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Choosing

| Need | Use |
|---|---|
| Lists and summaries over one or a few related objects | Standard reports and dashboards |
| Reports on custom objects | **Custom report types** (define them in the design) |
| Joins across many objects, large volumes, blended or external data, richer visuals | CRM Analytics or Tableau Next, after confirming licensing |
| Operational lists for users | List views, not reports |

## Rules

- Design the data model with reporting in mind: report types and the fields people filter and group by are part of the design.
- Put reports in shared folders with deliberate access. Do not leave production reports in personal folders.
- Dashboards run as a chosen user. Pick the running user deliberately: a fixed user shows everyone the same data, and a dynamic dashboard shows each viewer their own.
- Use filters on indexed or selective fields for reports on large objects; scheduled and large reports hurt performance.
- Do not hardcode user, record or role Ids in report filters; use roles, record types or picklists.
- Name reports and dashboards by audience and purpose (`Finance - Invoices by Status`).
- Managed packages: reports, dashboards and folders behave differently on upgrade, and subscribers can edit them. Ship report types and sample reports; let subscribers own dashboards unless the design says otherwise.
- Every KPI has a definition (formula, source fields, owner) recorded in `DESIGN.md`.
