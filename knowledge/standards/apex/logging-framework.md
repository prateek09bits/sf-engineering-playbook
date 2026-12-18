---
title: Logging framework
applies-to: [apex]
triggers: [logging, log, debug, monitoring, audit, error log]
last-reviewed: 2026-12-18
---

# Logging framework

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

`apex/error-handling-logging.md` says what to log. This file says how.

## One logger per codebase

- Use a single logging API for all Apex, Flow (through an invocable) and LWC (through an Apex method). No ad-hoc `System.debug` in committed code.
- **Internal orgs:** adopt an established open-source logger (for example Nebula Logger) after a security and licence review, or use the org's existing one. Record the choice in an ADR.
- **Managed packages:** do not depend on unpackaged code. Ship a small logger inside the package.

## Contract

```apex
Log.error('Invoice sync failed', exceptionOrNull, invoiceId);
Log.warn('Retry scheduled', null, invoiceId);
Log.info('Sync started', null, invoiceId);
```

- Levels: `ERROR`, `WARN`, `INFO`, `DEBUG`. Production default is `WARN` and above; raise per user or per feature with a setting, not a deploy.
- Each entry records: timestamp, level, message, related record Id, user, transaction or request Id, and stack trace for errors.
- Persist through a **Platform Event** consumed by a subscriber that writes a log record. This keeps entries when the main transaction rolls back (publish immediately; see `integration/events-and-cdc.md`).
- Flush and publish once per transaction, not per call, to respect event limits.

## Rules

- Never log secrets, tokens, or personal data. Mask identifiers where policy requires.
- Set a **retention** period and a scheduled cleanup job. Logs are data volume.
- Logging must not throw. Failures inside the logger are swallowed and never break business logic.
- Tests: the logger is bypassed or mocked so unit tests stay isolated, and at least one test asserts that an error is logged.
- Grant log object access to support and admin permission sets only.
