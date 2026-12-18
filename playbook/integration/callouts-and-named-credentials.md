---
title: Callouts and Named Credentials
applies-to: [integration]
triggers: [REST, SOAP, callout, external system, API, OAuth]
last-reviewed: 2026-12-18
---

# Callouts and Named Credentials

- **Always use Named Credentials** (with External Credentials) for endpoints and authentication. Never hardcode URLs, tokens, keys or passwords in Apex, Flow, custom settings or LWC.
- Use `callout:<NamedCredential>/path` in Apex. Endpoint differences between sandbox and production live in the Named Credential, not in code.
- Wrap each external system in one client class (`XxxClient`) behind an interface so it can be mocked with `HttpCalloutMock`.
- Set timeouts explicitly (default is 10 s; max 120 s). Handle non-2xx responses, malformed bodies and timeouts.
- **Retry with backoff** for transient failures (429, 5xx) through Queueable or Platform Events, capped, with a dead-letter record after the cap. Jobs must be idempotent.
- Do callouts asynchronously from triggers. Never hold a transaction open with a callout after uncommitted DML in the same context (it throws `You have uncommitted work pending`).
- Inbound REST (`@RestResource`): authenticate via Connected App or External Client App with scoped OAuth; validate input; return consistent status codes; version the URL (`/v1/`).
- Choose the pattern deliberately: request and reply (callout), fire-and-forget (Platform Event), data replication (CDC or scheduled Batch), UI mashup (Salesforce Connect or LWC callout via Apex).
- Respect external rate limits and Salesforce limits (100 callouts per transaction, 120 s cumulative timeout). Batch and bulkify payloads.
- Log request id and status, never the payload with sensitive data.
- Each integration has an owner, a monitoring approach and a documented failure runbook in `DESIGN.md`.
