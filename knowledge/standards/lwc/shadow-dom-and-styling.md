---
title: Shadow DOM, light DOM and CSS scoping
applies-to: [lwc, experience-cloud]
triggers: [shadow dom, light dom, synthetic shadow, slot, css scope, host, querySelector, lwc:dom, render-mode]
last-reviewed: 2026-12-18
---

# Shadow DOM, light DOM and CSS scoping

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

LWC components render inside a shadow tree: markup, CSS and events are encapsulated. Salesforce runtimes have used **synthetic shadow** (a polyfill) and, on some surfaces, **native shadow**. Confirm which applies to each target surface in the current documentation, and **write code that works in both**.

## What encapsulation means for you

- A component's CSS applies only to its own template. Parent CSS does not style a child's internals, and child CSS does not leak out.
- `document.querySelector` and global CSS selectors cannot reach into a component. Do not rely on them.
- Query your own template with `this.template.querySelector` or `lwc:ref`. Elements a parent passes into your `<slot>` belong to the parent's template.
- Events: a child's event does not cross the shadow boundary unless it is `composed`. See `lwc/events-and-communication.md`.

## Styling across boundaries

- Style a component's host with `:host`. Style slotted content with `::slotted()` (limited to the slotted element itself).
- The supported way to theme a child or a base component is **CSS custom properties** (styling hooks), which inherit through the boundary. See `lwc/slds2-and-theming.md`.
- Never target `.slds-*` classes in component CSS (see `lwc/slds2-and-theming.md`).
- Do not use `!important` or deep selectors to force styles into another component.

## Slots

- Use `<slot>` for composition (cards, layouts, modals). Name slots with `slot="name"` on the child content and `<slot name="name">` in the container. Provide fallback content inside the slot tag when useful.
- Listen for `slotchange` to react to slotted content. Do not assume slot content is present at `connectedCallback`.

## Light DOM

- Light DOM (`static renderMode = 'light'` in the class and `lwc:render-mode="light"` on the template) removes encapsulation so global CSS and outer selectors apply. Use it only when a requirement forces it: Experience Cloud theming that needs global styles, third-party libraries that need page-level DOM, or SEO and accessibility tooling that needs it.
- Confirm light DOM is supported on the target surface. Light DOM components cannot use `<slot>` the same way and lose style isolation: name classes carefully (`my-component-title`).

## Manual DOM

- `lwc:dom="manual"` and `lwc:inner-html` are escape hatches for third-party libraries and trusted rich content. Never pass untrusted data to them (see `lwc/lwc-security.md`).
- Libraries loaded from static resources must be tested under Lightning Web Security and the target shadow mode.
