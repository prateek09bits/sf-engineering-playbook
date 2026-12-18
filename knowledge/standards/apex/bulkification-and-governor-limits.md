---
title: Bulkification and governor limits
applies-to: [apex]
triggers: [bulk, data load, volume, batch, limits]
last-reviewed: 2026-12-18
---

# Bulkification and governor limits

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Rules

- Code must work for one record and for a full trigger batch in one transaction (use `bulk-test-records` in `knowledge/standards/POLICY.md`), and for data loads of millions via Batch.
- **No SOQL, DML or callouts inside loops.** Collect Ids, query once, map results, then DML once.
- Query only needed fields. Filter in SOQL, not in Apex. Use selective filters (indexed fields) on large objects.
- Use `Map<Id, SObject>` and `Set<Id>` for lookups instead of nested loops.
- Treat the per-transaction governor limits (SOQL queries, DML statements, query rows, heap, CPU time, callouts) as hard budgets. **Look up the current values; do not rely on numbers written in documents.** Read them live from the org by running anonymous Apex that prints the `Limits.getLimit...()` values, or use `playbook-lookup`.
- Use `Limits` class only for diagnostics, not to drive business flow.
- Large data: Batch Apex (scope 200 by default) or Queueable chains. See `apex/async-apex.md`.
- Avoid `SELECT *`-style thinking: never query all fields.
- Prefer `Database.insert(records, false)` with result handling when partial success is acceptable.

## Anti-patterns to flag in review

- `for (...) { [SELECT ...] }`
- `for (...) { insert x; }`
- `List.contains` inside a loop on large lists
- Querying in a getter or constructor called repeatedly
- Unbounded `LIMIT`-less queries in synchronous code on high-volume objects
