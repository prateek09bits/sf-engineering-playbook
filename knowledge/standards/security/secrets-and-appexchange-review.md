---
title: Secrets and AppExchange security review
applies-to: [managed-package, integration]
triggers: [secret, credential, AppExchange, security review]
last-reviewed: 2026-12-18
---

# Secrets and AppExchange security review

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Secrets

- No secrets in source control, ever: tokens, keys, passwords, auth URLs, JWT private keys. This includes sample data and test classes.
- Runtime secrets live in Named Credentials / External Credentials. CI secrets live in the CI provider's secret store (for example `SFDX_AUTH_URL`).
- Rotate any secret that was committed, even if the commit was later removed from history.
- Protected custom metadata or custom settings in a managed package are for configuration that the subscriber cannot read; they are not a place for long-lived credentials.

## AppExchange security review (managed packages)

Plan for it from the start; failures are expensive to fix at the end.

- Run Salesforce Code Analyzer and fix all findings the review cares about (CRUD/FLS, sharing, injection, XSS, hardcoded credentials).
- Enforce CRUD/FLS and sharing everywhere (see `security/crud-fls-sharing.md`). No `without sharing` without justification.
- No client-side secrets, no callouts to endpoints you do not control without documentation, TLS only.
- Provide the reviewer with a working test environment, documentation and test credentials as the program requires.
- Treat third-party libraries as in scope: pin versions, keep a list, scan them.
- Check the current review requirements in the Salesforce Partner Community before each submission; they change.
