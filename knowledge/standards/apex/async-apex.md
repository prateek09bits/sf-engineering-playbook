---
title: Asynchronous Apex
applies-to: [apex]
triggers: [batch, queueable, scheduled, async, callout from trigger]
last-reviewed: 2026-12-18
---

# Asynchronous Apex

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Choosing

| Need | Use |
|---|---|
| Process large data sets (thousands to millions of rows) | Batch Apex (`Database.Batchable`, usually `Database.Stateful` only if state is required) |
| Chained or follow-up work, callouts after DML, passing sObjects | Queueable (`Database.AllowsCallouts` if needed) |
| Run on a schedule | `Schedulable` that only starts a Batch or Queueable |
| Fire-and-forget from trigger with no tracking | Queueable, not `@future` |
| Decoupled event handling | Platform Events, see `integration/events-and-cdc.md` |

## Rules

- Prefer Queueable over `@future`. Use `@future` only for legacy code or mixed DML separation, with a comment why.
- Callouts from triggers must go through async. Never call out synchronously in a trigger.
- Batch: default scope 200, lower it for heavy logic or callouts. Keep `execute` bulk-safe. Handle `finish` for summary and error notification.
- Guard against starting async from async uncontrollably: check `System.isBatch()`, `System.isQueueable()`, and cap chain depth.
- Make jobs idempotent. A retry or duplicate run must not create duplicate data.
- Use `System.enqueueJob` with `AsyncOptions` (delay, dedupe signature) where supported instead of hand-rolled throttling.
- Monitor: record job Ids, surface failures through the logging standard.
- Test with `Test.startTest()` / `Test.stopTest()` so the async work runs, and assert the outcome.
