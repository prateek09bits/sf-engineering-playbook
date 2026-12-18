---
title: UI error handling and states
applies-to: [lwc, experience-cloud]
triggers: [error, errorCallback, toast, validation, loading, empty state, spinner, message, reduceErrors]
last-reviewed: 2026-12-18
---

# UI error handling and states

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

Server-side rules are in `apex/error-handling-logging.md`. This file covers what the user sees.

## Every data-driven component has four states

1. **Loading:** `lightning-spinner` or skeleton with alternative text. Disable actions that would double-submit.
2. **Empty:** a clear message and, where useful, the next action.
3. **Error:** a plain-language message and what the user can do. Never show a stack trace, an Id, a raw exception or a SOQL fragment.
4. **Success:** a confirmation for actions that change data.

## Rules

- **One shared error reducer** module (for example `c/errorUtils` with `reduceErrors`) that turns Apex, UI API, GraphQL and JavaScript errors into a list of messages. Do not copy it into each component.
- Choose the channel deliberately:

| Situation | Use |
|---|---|
| Field validation | Inline, on the field (`setCustomValidity`, `reportValidity`) |
| Failure of an action the user started | Inline message near the action, plus a toast if the user may have navigated |
| Page-level or load failure | A visible error region |
| Background success | Toast |

- Inline and page-level errors use `role="alert"` or an `aria-live` region so screen readers announce them (see `lwc/accessibility-and-slds.md`).
- Validate input in the client for quick feedback **and** on the server. Client validation is not security.
- Put an **error boundary** (`errorCallback`) at the top of a feature so one failing child shows a fallback instead of a blank page. Log the error (Apex logging endpoint or platform event; see `apex/logging-framework.md`).
- Catch promise rejections from imperative Apex calls. An unhandled rejection is a silent failure.
- Use custom labels for all messages so they can be translated.
- Test error states in Jest by forcing wire and Apex errors (see `testing/lwc-jest.md`).
