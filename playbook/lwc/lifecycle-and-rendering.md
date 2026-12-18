---
title: LWC lifecycle and rendering
applies-to: [lwc, experience-cloud]
triggers: [lifecycle, connectedCallback, renderedCallback, disconnectedCallback, errorCallback, render, rerender, reactivity]
last-reviewed: 2026-12-18
---

# LWC lifecycle and rendering

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

## Hooks

| Hook | Runs | Use for | Avoid |
|---|---|---|---|
| `constructor()` | Component created | Initialise fields; call `super()` first | Reading attributes, children or the DOM; they are not ready |
| `connectedCallback()` | Component inserted into the DOM (can run more than once if it is moved or re-inserted) | Subscribe to events and LMS, start non-wire data loads | Heavy work; assuming it runs once |
| `renderedCallback()` | After **every** render | DOM-dependent work (focus, third-party library init) | Changing reactive state unguarded: it causes render loops |
| `disconnectedCallback()` | Component removed | Unsubscribe, clear timers, remove listeners | Async work |
| `errorCallback(error, stack)` | A descendant throws | Error boundary: show fallback UI, log | Swallowing errors without logging |

Order: parent constructs and connects, then renders, then children construct and connect. `renderedCallback` fires **child first, then parent**.

## Rules

- Guard `renderedCallback` with a flag (`hasRendered`) for one-time setup. Never set a property in it that changes the template unless guarded.
- Every subscription, interval, timeout or listener created in `connectedCallback` is released in `disconnectedCallback`.
- **Reactivity:** fields are reactive when reassigned. Reassign objects and arrays (`this.items = [...this.items, x]`). Use `@track` only for nested mutation you cannot avoid; prefer replacing the reference.
- Do not mutate `@api` properties inside the component. Copy to a private field.
- Getters must be cheap and side-effect free. They run on every render: no queries, no `JSON.stringify` of big objects, no state changes.
- Prefer `@wire` to fetch reactive read data; call imperatively for user-triggered actions and DML (see `lwc/data-access.md`).
- Use `lwc:ref` (where supported) or `this.template.querySelector` after render. Do not query in `constructor`.
- Wrap the top of a feature tree in an error boundary with `errorCallback` (see `lwc/ui-error-handling.md`).
