---
title: CRUD, FLS and sharing in code
applies-to: [all]
triggers: [security, permission, profile, FLS, sharing, with sharing]
last-reviewed: 2026-12-18
---

# CRUD, FLS and sharing in code

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

- **Enforce object and field access** in all code that runs for users:
  - SOQL: `WITH USER_MODE` (preferred) or `WITH SECURITY_ENFORCED`.
  - DML: `Database.insert(records, AccessLevel.USER_MODE)` or equivalent; or `Security.stripInaccessible()` when you need to filter fields instead of failing.
  - Use system mode only for a documented reason (for example writing a log record), isolated in a small, reviewed method.
- **Sharing:** every class declares `with sharing` (default), `inherited sharing` (for utilities), or `without sharing` (exception, reason in a comment, second reviewer).
- **SOQL/SOSL injection:** use bind variables. If dynamic SOQL is unavoidable, use `String.escapeSingleQuotes` and allow-list field and object names.
- **XSS and DOM:** do not use `innerHTML` or `lwc:dom="manual"` with untrusted data. Use `lightning-formatted-rich-text` for rich content. In Visualforce, encode output (`JSENCODE`, `HTMLENCODE`).
- **`@AuraEnabled` and REST:** treat all parameters as untrusted. Check access in the service layer, not only in the UI. Do not return more fields than the UI needs.
- **Permission sets:** grant Apex class, field, object, tab and custom permission access through permission sets. Provide least-privilege sets, not one super set.
- **Custom permissions** gate features and bypasses (for example trigger bypass), not hardcoded user or profile names.
- No hardcoded Ids, user names or emails in code.
- Run Code Analyzer (`sf code-analyzer run`) with the security ruleset; high-severity findings block merge.
