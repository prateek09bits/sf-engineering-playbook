---
title: Error handling and logging
applies-to: [apex]
triggers: [error, exception, logging, retry]
last-reviewed: 2026-12-18
---

# Error handling and logging

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

- Catch specific exceptions. Never swallow an exception silently; log it or rethrow it.
- Define a small set of custom exceptions per domain (`InvoiceException extends Exception`), not one per error.
- `@AuraEnabled` methods: catch, log, then throw `AuraHandledException` with a user-safe message. Never leak stack traces or record data to the UI.
- REST resources: return proper HTTP status codes and a consistent JSON error body.
- DML: use `Database.*(records, false)` when partial success is allowed, inspect `SaveResult`/`UpsertResult` errors per row, and report which rows failed and why.
- Use `addError` on the record in triggers for validation failures the user should see.
- Logging goes through one logging utility (platform event or custom object backed, or the org's chosen logger). No scattered `System.debug` in committed code except behind a debug flag.
- Never log secrets, tokens or personal data.
- Async and integrations: store failures with enough context to retry (record Id, payload reference, attempt count) and cap retries. See `integration/callouts-and-named-credentials.md`.
