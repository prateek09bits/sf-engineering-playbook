---
title: LWC data access patterns
applies-to: [lwc, experience-cloud]
triggers: [wire, lds, lightning data service, getRecord, graphql, apex, refreshApex, cacheable, imperative, uiRecordApi]
last-reviewed: 2026-12-18
---

# LWC data access patterns

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

## Choosing

| Need | Default |
|---|---|
| One record by Id, display fields | `getRecord` / `getFieldValue` (LDS wire) |
| Standard create, edit or view form | `lightning-record-form`, `lightning-record-edit-form`, `lightning-record-view-form` |
| Object and picklist metadata | `getObjectInfo`, `getPicklistValues` |
| Related records, filtering, cursor pagination, avoiding over-fetch | GraphQL wire adapter |
| Complex logic, aggregates, bulk DML, callouts | Apex (`@AuraEnabled`, `cacheable=true` for reads) |
| Record lookup UI | `lightning-record-picker` |
| Live updates | `lightning/empApi` with Platform Events or CDC |
| External systems | Apex with Named Credentials; never a callout from the browser with secrets |

Prefer the higher rows: LDS gives sharing, field-level security, caching and cross-component consistency for free.

## Rules

- **Wire for reactive reads, imperative for actions.** Use `@wire` for data that should refresh when inputs change (prefix reactive params with `$`). Call Apex imperatively on a user action and for DML.
- Keep the wire result object when you need `refreshApex(this.wiredResult)`. Handle both `data` and `error`.
- Mark read-only Apex `@AuraEnabled(cacheable=true)`. A cacheable method must not change data.
- After a data change, refresh the affected data: `refreshApex`, `notifyRecordUpdateAvailable`, or `RefreshEvent` from `lightning/refresh`. Do not reload the whole page.
- Apex methods return only the fields the UI needs, enforce CRUD/FLS and sharing (see `security/crud-fls-sharing.md`), and return DTOs when the shape matters.
- Show loading, empty and error states for every data call (see `lwc/ui-error-handling.md`).
- Do not call Apex in a loop, in `renderedCallback`, or from a getter. Debounce search-as-you-type (delay: `ui-debounce-ms` in `knowledge/standards/POLICY.md`).
- Use `@salesforce/schema` imports for object and field references so renames and deletions fail at deploy time, not at runtime.
- Never trust data from the client in Apex; validate on the server.
