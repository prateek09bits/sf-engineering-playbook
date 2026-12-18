---
title: SLDS 2, styling hooks and theming
applies-to: [lwc, experience-cloud]
triggers: [slds, slds 2, styling hook, dark mode, theme, branding, css, colour, color, spacing, design token]
last-reviewed: 2026-12-18
---

# SLDS 2, styling hooks and theming

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

Check the current Lightning Design System documentation (https://www.lightningdesignsystem.com/ ; it renders with JavaScript, so reach it through `playbook-lookup`), and use the design-systems skills in `sf-skills` to apply and validate. This file sets our rules.

## Hooks

| Tier | Prefix | Our rule |
|---|---|---|
| Global semantic | `--slds-g-*` | **Default.** Use for colour, spacing, sizing, type, radius, shadow |
| Component | `--slds-c-*` | Only to customise a specific base component that documents the hook |
| Shared | `--slds-s-*` | **Do not use.** Reserved for Salesforce |
| Legacy | `--lwc-*` tokens | Migrate to `--slds-g-*` |

- Always write hooks with a fallback: `background: var(--slds-g-color-surface-1, #ffffff);`. Use the light-mode default as the fallback.
- Never reassign a platform hook's value. Salesforce owns those.
- Colour hooks come with a number (`surface-1`, `on-surface-2`). Pair a surface with an **on-surface** colour from the same family so contrast holds in dark mode.
- Use spacing hooks for margin, padding and gap, and sizing hooks for width and height. Use density-aware variants where the component adapts to compact or comfy density.

## Rules

- **No hardcoded colours or spacing** that a hook can express. Leave plain numeric layout values (`100%`, `auto`, `0`, `flex: 1`) alone.
- **Never override `.slds-*` classes** in component CSS, directly or in compound selectors. Add your own component-scoped class (`myComponent-title`) next to the SLDS class and style that. Keep the SLDS class in the markup.
- Support **dark mode**. Test every component in light and dark.
- Follow the current SLDS guidance on how much of a UI is neutral surface, accent and expressive colour. It is SLDS guidance, not our policy, so look it up. Do not decorate everything.
- Prefer base components and SLDS utility classes over custom CSS. Prefer SLDS blueprints for patterns that have no base component.
- Icons come from the SLDS icon sets (`lightning-icon`). Do not embed custom SVG icons without a reason.
- Responsive layout uses `lightning-layout` and `lightning-layout-item` or CSS grid, mobile first. No fixed pixel widths for page-level structure.

## Experience Cloud theming and branding

- Brand through the site's branding set and theme hooks, not by overriding SLDS in each component.
- Test with the site's real theme, in light DOM or shadow as deployed.
- Guest and external users may see different branding contexts; test both.

## Checks

Run the SLDS linter in CI or locally: `npx @salesforce-ux/slds-linter@latest lint .` Zero errors; review any warning. See `playbook-review`.
