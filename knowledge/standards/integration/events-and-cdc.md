---
title: Platform Events and Change Data Capture
applies-to: [integration]
triggers: [platform event, change data capture, streaming, event-driven]
last-reviewed: 2026-12-18
---

# Platform Events and Change Data Capture

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

- Use **Platform Events** for custom, decoupled messages (business events). Use **Change Data Capture** to stream record changes to subscribers without custom publishing code.
- Design events as contracts: stable field names, a version field, small payloads, IDs rather than full records.
- Choose publish behaviour deliberately: *publish after commit* for events that must reflect saved data; *publish immediately* only when the event should survive a rollback (for example logging).
- Subscribers (Apex trigger on the event, Flow, or external CometD/Pub/Sub API client) must be **idempotent** and bulk-safe. Events can be delivered more than once and in batches.
- Apex event triggers run as the Automated Process user; set the running user or use `EventBus.TriggerContext.currentContext().setResumeCheckpoint(replayId)` for retry on failure, with a retry cap.
- Mind allocation limits for event publishing and delivery for the org's edition, and plan monitoring. CDC entities must be enabled explicitly.
- External subscribers: use the Pub/Sub API (gRPC) for new work, store the replay ID and handle replay window expiry (look up the current event retention period).
- Do not use events as a queue for guaranteed ordered processing across records.
