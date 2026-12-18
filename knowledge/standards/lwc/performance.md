---
title: LWC performance
applies-to: [lwc, experience-cloud]
triggers: [performance, slow, rerender, lazy load, datatable, large data, debounce, memory, bundle size, caching]
last-reviewed: 2026-12-18
---

# LWC performance

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

Measure before optimising (browser Performance tab, Lightning Usage and Salesforce page-performance tools). Fix the slowest user journey first.

## Rendering

- Render only what is visible: `lwc:if` around expensive subtrees, tabs and accordions load content on demand.
- Keep getters cheap and cache the result of heavy transforms. Never trigger state changes from a getter.
- Avoid unnecessary re-renders: reassign state only when the value actually changed; split a big component so only the changing part re-renders.
- Use stable keys in lists (see `lwc/template-and-directives.md`).
- Avoid `renderedCallback` work that is not guarded (see `lwc/lifecycle-and-rendering.md`).

## Data

- Fetch only needed fields and rows. Use LDS and cacheable Apex so data is shared and cached across components (see `lwc/data-access.md`).
- **Large lists:** `lightning-datatable` with `enable-infinite-loading` and `onloadmore`, or server-side paging. Never render thousands of rows.
- Debounce input-driven queries (delay: `ui-debounce-ms` in `knowledge/standards/POLICY.md`). Do not call Apex per keystroke.
- One wire adapter per data need; avoid duplicate calls from sibling components, and pass data down instead.

## Loading and memory

- Load third-party libraries once, lazily, with `loadScript` and `loadStyle` (`lightning/platformResourceLoader`), only on the components that use them. Pin versions.
- Release timers, listeners and LMS subscriptions in `disconnectedCallback` to avoid leaks.
- Keep the number of components on a page reasonable; heavy pages should defer secondary regions.
- Prefer base components and platform features to custom code; they are optimised and cached.

## Budgets

- Agree a target for the key page (for example time to interactive) in `DESIGN.md` and test it with realistic data volumes, not an empty sandbox.
- Test with throttled network and CPU for Experience Cloud and mobile.
