---
title: Trigger framework
applies-to: [apex]
triggers: [trigger, before insert, after update, record-triggered]
last-reviewed: 2026-12-18
---

# Trigger framework

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Rules

- **One trigger per object.** The trigger contains no logic; it delegates to a handler class.
- Trigger declares all events it may need, and the handler dispatches by `Trigger.operationType`.
- Handler methods take collections (`List<SObject>`, `Map<Id, SObject>`) and are bulk-safe.
- Handlers call services for business logic. They do not contain SOQL or DML loops.
- Guard against recursion with a static set of processed Ids, not a boolean flag.
- Must be bypassable by a custom permission or custom metadata flag, for data loads and tests.
- If a record-triggered Flow also exists on the object, document the order of execution in the design.
  Do not split one piece of logic between Flow and trigger without reason.

## Shape

```apex
trigger AccountTrigger on Account (before insert, before update, after insert, after update, before delete, after delete, after undelete) {
    new AccountTriggerHandler().run();
}
```

The base handler (`TriggerHandler`) provides `run()`, which routes to `beforeInsert()`, `afterUpdate()`
and so on. Subclasses override only what they need. If the org already has a trigger framework
(for example Kevin O'Hara's or Apex Trigger Actions), use it rather than adding a second one.

## Checklist

- [ ] One trigger for the object, no logic in the trigger file
- [ ] Bulk tested at `bulk-test-records` in `knowledge/standards/POLICY.md`
- [ ] Recursion guarded
- [ ] Bypass mechanism exists
- [ ] No SOQL/DML inside loops
