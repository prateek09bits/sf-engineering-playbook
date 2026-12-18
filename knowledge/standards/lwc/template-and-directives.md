---
title: LWC templates and directives
applies-to: [lwc, experience-cloud]
triggers: [template, html, directive, lwc:if, for:each, iterator, key, slot, conditional rendering, expression]
last-reviewed: 2026-12-18
---

# LWC templates and directives

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

LWC templates are deliberately limited. Keep logic in JavaScript and templates declarative.

## Rules

- **No expressions in templates.** Use a property, or a getter for anything computed. Do not write arithmetic, comparisons, ternaries, string concatenation, method calls or object and array literals in the markup. The platform has been adding limited template expressions; check the current release notes, and still prefer getters for anything non-trivial and for readability.
- **Conditional rendering:** use `lwc:if`, `lwc:elseif`, `lwc:else`. Treat `if:true` and `if:false` as legacy; do not write them in new code. Bind to a real boolean (use a getter such as `get hasItems()`).
- **Lists:** every `for:each` or `iterator` child has a stable, unique `key` from the data (record Id), **never the loop index**. Nested loops need their own keys.
- **Events:** bind a handler by name (`onclick={handleSave}`). Pass context with `data-*` attributes and read `event.currentTarget.dataset`. Do not use inline arguments or `bind`.
- **Two-way binding does not exist.** Handle `onchange` and update the property.
- **Slots:** see `lwc/shadow-dom-and-styling.md`. Name them, give fallback content, and document them as part of the component API.
- **Child references:** prefer `lwc:ref` (where supported) or `this.template.querySelector` with a `data-id` or class, never a tag name alone.
- **Attributes:** kebab-case in markup (`record-id`), camelCase in JavaScript (`recordId`). A property name must not begin with `on`, `aria` or `data`, and `slot`, `part` and `is` are reserved.
- Keep templates shallow. If a template needs more than two or three levels of nesting, extract a child component.
- Use `lwc:spread` or `lwc:on` only where a dynamic set of attributes or handlers is really required, and only after checking they are available at the API version in use.
- Use `lwc:is` and dynamic components only with a reviewed reason, since they affect testing and bundling.
