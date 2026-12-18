---
title: Service and selector layering
applies-to: [apex]
triggers: [service, query, selector, business logic]
last-reviewed: 2026-12-18
---

# Service and selector layering

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

| Layer | Responsibility | Rules |
|---|---|---|
| Trigger / Controller / REST resource / Invocable | Entry point only | No business logic. Validates input shape, calls a service. |
| Service (`XxxService`) | Business logic, orchestration, DML | Stateless, bulk-safe, static or injected. Public methods take and return collections or DTOs. |
| Selector (`XxxSelector`) | All SOQL for an object | One place per object. Enforces `WITH USER_MODE` (or `WITH SECURITY_ENFORCED` in older code) and consistent field lists. |
| Domain (optional) | Record-level rules for one object | Used when validation rules grow beyond a few methods. |
| DTO / wrapper | Data crossing boundaries | Plain classes. Do not expose SObjects from `@AuraEnabled` where shape matters. |

## Rules

- Controllers (`@AuraEnabled`, `@RestResource`, invocable) call services. Services call selectors.
- SOQL lives only in selectors. DML lives only in services (or domain/handlers).
- Declare sharing explicitly on every class: `with sharing` by default. `without sharing` needs a code comment and reviewer sign-off.
- Make dependencies replaceable in tests (interface, or virtual methods) when a class calls an external system.
- Keep methods short and single-purpose. Keep classes under `max-class-lines` in `knowledge/standards/POLICY.md`.
- Public Apex in a managed package: expose only what must be `global`. See `delivery/upgrade-safe-changes.md`.
