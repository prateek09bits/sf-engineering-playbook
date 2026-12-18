---
title: Flow standards
applies-to: [flow]
triggers: [flow, screen flow, fault path]
last-reviewed: 2026-12-18
---

# Flow standards

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

- Name per `principles/naming-conventions.md`. Always fill Description: what it does, trigger, owner.
- **Fault paths** on every element that can fail (DML, Get Records where required, Apex actions, callouts). A fault path logs (per `apex/error-handling-logging.md`) and, for screens, shows a clear message.
- **No DML or Get Records inside loops.** Build a collection, then do one operation after the loop.
- Use **entry conditions** and "only when a record is updated to meet the condition" to avoid unnecessary runs and recursion.
- Do not hardcode record Ids, profile names or URLs. Use Custom Metadata, Custom Labels or Custom Settings.
- Use subflows for reusable logic. Keep a flow readable on one screen where possible; label elements with intent, not defaults like "Get_Records_1".
- Run in system mode only with a reason; default to the context the flow needs. Screen flows respect user permissions.
- Set an explicit API version and keep flows Active only after testing; use Flow Tests where available.
- Document variables with clear names and descriptions. Mark input/output variables deliberately.
