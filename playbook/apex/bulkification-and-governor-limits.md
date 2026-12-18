---
title: Bulkification and governor limits
applies-to: [apex]
triggers: [bulk, data load, volume, batch, limits]
last-reviewed: 2026-12-18
---

# Bulkification and governor limits

## Rules

- Code must work for 1 and for 200 records in one transaction, and for data loads of millions via Batch.
- **No SOQL, DML or callouts inside loops.** Collect Ids, query once, map results, then DML once.
- Query only needed fields. Filter in SOQL, not in Apex. Use selective filters (indexed fields) on large objects.
- Use `Map<Id, SObject>` and `Set<Id>` for lookups instead of nested loops.
- Check limits that matter to the design: 100 SOQL, 150 DML, 50,000 query rows, 10 MB heap (sync), 10 s CPU (sync) per transaction. Treat them as hard budgets.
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
