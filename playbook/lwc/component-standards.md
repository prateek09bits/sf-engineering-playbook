---
title: LWC component standards
applies-to: [lwc, experience-cloud]
triggers: [component, screen, UI, lightning web component]
last-reviewed: 2026-12-18
---

# LWC component standards

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

- One component per folder. Keep components small; split into presentational (props in, events out) and container (data access) components.
- Use base Lightning components and `lightning-record-*-form` or LDS wire adapters (`getRecord`, `getObjectInfo`, GraphQL wire) before writing custom Apex.
- Apex is for what LDS cannot do. Mark read-only methods `@AuraEnabled(cacheable=true)`; imperative calls handle errors explicitly.
- Public API via `@api` is part of the contract: document it in a header comment and keep it stable.
- Communicate child to parent with `CustomEvent`; parent to child with `@api` properties. Use Lightning Message Service for unrelated components. No global state hacks.
- Do not manipulate the DOM directly outside `this.template.querySelector` within the component. No jQuery, no `document.*`.
- Show loading, empty and error states. Show user-safe error messages (see `apex/error-handling-logging.md`).
- Custom labels for user-facing text; no hardcoded strings if the app is translated or packaged.
- Use `@salesforce/schema` imports for field references so deletes and renames are caught at deploy time.
- ESLint and Jest must pass. See `testing/lwc-jest.md`.
- Specify `<apiVersion>` and `<targets>` deliberately in `*.js-meta.xml`; expose to the narrowest set of targets.
- Lightning Web Security applies; do not depend on Locker-only behaviour.
