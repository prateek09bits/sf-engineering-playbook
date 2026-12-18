---
title: Project type - integration
applies-to: [integration]
triggers: [integration, API, middleware, sync, external system]
last-reviewed: 2026-12-18
---

# Integration project

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Standards that always apply

`principles/*`, `integration/*`, `security/*`, `apex/async-apex.md`, `apex/error-handling-logging.md`,
`apex/bulkification-and-governor-limits.md`, `apex/apex-testing.md`, `delivery/*`.

## Questions to answer before design

1. Systems involved, direction of data (in, out, both), system of record per entity?
2. Pattern: real-time request and reply, event-driven, or batch replication?
3. Expected volume and peak rate; external system rate limits and SLAs?
4. Authentication supported by the other side (OAuth, JWT, mutual TLS, API key)?
5. Idempotency keys and external Ids available?
6. Failure handling: retry policy, dead-letter, alerting, who gets paged?
7. Is middleware (MuleSoft or other) in the path?
8. Data sensitivity and masking; what must not be logged?
9. Sandbox or test endpoints and test data available for the external system?

## Design must include

Sequence diagrams per flow, payload contracts and versioning, error and retry design, monitoring and
runbook, Named Credential and External Credential setup per environment.
