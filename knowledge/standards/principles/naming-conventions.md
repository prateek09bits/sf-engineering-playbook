---
title: Naming conventions
applies-to: [all]
triggers: [naming, new component, new object]
last-reviewed: 2026-12-18
---

# Naming conventions

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

| Item | Convention | Example |
|---|---|---|
| Apex class | PascalCase, suffix by role | `AccountService`, `AccountSelector`, `AccountTriggerHandler`, `InvoiceSyncBatch`, `InvoiceSyncQueueable` |
| Apex test | class name + `Test` | `AccountServiceTest` |
| Apex trigger | `<Object>Trigger`, one per object | `AccountTrigger` |
| Apex method / variable | camelCase, verbs for methods | `calculateDiscount`, `accountsById` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| Custom object / field | PascalCase API name, plural label for objects | `Invoice_Line__c`, `Billing_Status__c` |
| LWC | camelCase folder, one component per folder | `accountSummaryCard` |
| Flow | `<Object>_<Trigger/Purpose>_<Type>` | `Account_BeforeSave_SetDefaults`, `Case_Intake_Screen` |
| Permission set | by capability, not by person | `Invoice_Manager`, `Invoice_Read_Only` |
| Custom metadata type | singular, `__mdt` | `Integration_Setting__mdt` |
| Git branch | `<type>/<ticket>-short-desc` | `feature/ACME-142-invoice-sync` |

## Rules

- No abbreviations a new developer would not know. No numbers as suffixes (`Account2`).
- Managed packages: field and class names must be final before the first promoted release. Renames
  are not allowed after release. See `delivery/upgrade-safe-changes.md`.
- Labels are for users, API names are for code. Write both deliberately.
