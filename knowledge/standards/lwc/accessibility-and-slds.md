---
title: Accessibility and SLDS
applies-to: [lwc, experience-cloud]
triggers: [accessibility, WCAG, SLDS, styling, portal]
last-reviewed: 2026-12-18
---

# Accessibility and SLDS

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

- Target WCAG 2.1 AA. Experience Cloud and customer-facing UI must meet it; internal UI should.
- Use SLDS styling hooks and design tokens for colour, spacing and typography. Do not override SLDS classes or hardcode hex colours and pixel sizes.
- Prefer base components; they carry accessibility built in.
- Every input has a visible label or `aria-label`. Images have `alt` text (empty `alt` if decorative).
- Everything works with the keyboard alone: logical tab order, visible focus, no keyboard traps. Interactive elements are real buttons and links, not clickable `div`s.
- Do not convey meaning by colour alone. Check contrast (4.5:1 for normal text).
- Announce dynamic changes (errors, toasts, loading) using `aria-live` regions or `ShowToastEvent` appropriately.
- Test with a screen reader at least once for new interaction patterns, and run an automated check (for example the sf-skills accessibility skills, or axe) in review.
- Right-to-left and localisation: use `lightning-formatted-*` components and custom labels, avoid string-concatenated sentences.
