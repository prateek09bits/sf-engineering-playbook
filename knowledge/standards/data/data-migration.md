---
title: Data migration and bulk loads
applies-to: [data-model, internal-org, managed-package]
triggers: [migration, data load, import, historical data, cutover, bulk api]
last-reviewed: 2026-12-18
---

# Data migration and bulk loads

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Plan

- Write a migration plan before design is approved: sources, owners of the data, volumes, cleansing rules, load order, cutover window, rollback.
- The business owns data quality. Engineering owns the load process and the reconciliation report.
- Rehearse the full load in a **full or partial copy sandbox** at least once with production-sized data. Record timings.

## Mechanics

- Use **Bulk API 2.0** (`sf data import bulk`, `sf data upsert bulk`) for large volumes; use `sf data import tree` only for small seed sets.
- Define an **External Id** on each target object and use **upsert**, so reruns are safe and relationships resolve without Salesforce Ids.
- Load **parents before children**. Resolve lookups through external Ids.
- To avoid row-lock errors, sort child rows by parent Id and, if locks persist, run the job serially or lower the batch size.
- To preserve original created dates or owners, grant the *Set Audit Fields upon Record Creation* permission to the loading user for the load only.
- Bypass triggers, flows, validation rules and duplicate rules for the load through the bypass mechanism in `apex/trigger-framework.md`, never by editing them. Re-enable and verify afterwards.
- Watch storage limits and the daily Bulk API allocation for the edition.

## Verify

- Reconcile: row counts per object against the source, plus a sample of field-level comparisons and relationship integrity checks.
- Keep success and error files from every job as evidence.
- Define the rollback before the load (delete by load-batch marker field, or restore from backup). Some data changes cannot be undone; say which.
