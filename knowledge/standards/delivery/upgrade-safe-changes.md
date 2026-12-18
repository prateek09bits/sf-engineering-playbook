---
title: Upgrade-safe changes
applies-to: [managed-package]
triggers: [upgrade, subscriber, global, backward compatible]
last-reviewed: 2026-12-18
---

# Upgrade-safe changes

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

Once a package version is **promoted and released**, some things can never change. Design for this before the first release.

## Cannot be changed or removed after release

- `global` Apex classes, methods, interfaces, enums and variables (signature, access, removal). You cannot delete a `global` class.
- Custom object and field API names, and the data type of existing fields (most type changes are blocked).
- The namespace.
- Removing a custom field or object that was in a released version is restricted; deprecate instead.
- Public (`@AuraEnabled`) API surface that subscribers' components depend on.

## Practices

- Keep the `global` surface **as small as possible**. Use `public` internally. Expose extension points through interfaces and virtual classes deliberately.
- Prefer adding to changing: new fields, new methods, new classes, new optional parameters (through new overloads).
- **Deprecate** with `@deprecated` and keep behaviour until a major version plan allows removal.
- Never rely on subscribers keeping default configuration. Their admins may edit layouts, validation rules, flows and picklists. Layouts and some metadata are not overwritten on upgrade; use permission sets and flexipages deliberately.
- Picklist values: adding is safe; removing or renaming is not. Subscribers' data may use them.
- Do not hardcode subscriber-specific Ids or names. Use custom metadata types for configuration (mark protected where subscribers should not edit).
- Handle **post-install and upgrade** with an `InstallHandler` that is idempotent and tolerates being run on upgrade and in any org state.
- Check API version drift: new package versions can raise `sourceApiVersion`; test behaviour changes.
- Run `playbook-review` and an upgrade test in a clean org before promoting each version.
