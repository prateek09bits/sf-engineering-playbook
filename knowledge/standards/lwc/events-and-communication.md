---
title: Events and component communication
applies-to: [lwc, experience-cloud]
triggers: [event, customevent, dispatchevent, bubbles, composed, lightning message service, lms, pubsub, communication, parent child]
last-reviewed: 2026-12-18
---

# Events and component communication

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

## Choosing

| Situation | Use |
|---|---|
| Parent to child | `@api` properties and methods |
| Child to parent | `CustomEvent` |
| Siblings under one parent | Child event to parent, parent passes data down |
| Components in different parts of the page, or LWC with Aura or Visualforce | Lightning Message Service (LMS) |
| Cross-component shared state in one app | A small shared store module, used deliberately (see `lwc/performance.md` on re-renders) |
| Server-pushed changes | Platform Events, CDC (see `integration/events-and-cdc.md`) via `lightning/empApi` |

## CustomEvent rules

- Names: lowercase, no spaces, no capitals. Do not prefix `on`; the parent adds it (`onselect`). Name the fact, not the UI (`recordchange`, not `buttonclicked`).
- **Minimum propagation:** default is `bubbles: false, composed: false`. Use `composed: true` only when the event must cross a shadow boundary, and avoid `bubbles: true` with `composed: true` unless a grandparent genuinely needs it.
- Put data in `detail`. Pass primitives directly; pass **copies** of objects and arrays so the receiver cannot mutate your state.
- Document every event the component dispatches (name, `detail` shape) next to its `@api` properties.
- Do not dispatch events from `constructor`. Do not use events to reach up more than one level when a property or LMS is clearer.

## LMS rules

- Define a message channel (`*.messageChannel-meta.xml`) per topic; keep payloads small and stable.
- Subscribe in `connectedCallback`, **unsubscribe in `disconnectedCallback`**. Use the application scope only when messages must reach outside the component's own region.
- Treat the payload as untrusted input: validate before acting.

## Avoid

- `window`/`document` events and the old pubsub module for cross-component messaging.
- Direct calls into another component's internals through `querySelector` and private members. Only call `@api` methods.
- Events that carry sensitive data across an LMS channel that other packages can subscribe to.
