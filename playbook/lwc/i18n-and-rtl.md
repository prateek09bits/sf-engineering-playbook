---
title: Internationalisation, localisation and right-to-left
applies-to: [lwc, experience-cloud]
triggers: [i18n, translation, locale, language, rtl, right-to-left, currency, date format, custom label, multi-language]
last-reviewed: 2026-12-18
---

# Internationalisation, localisation and right-to-left

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

## Rules

- **No hardcoded user-facing text.** Use custom labels (`@salesforce/label/c.My_Label`) for all text, including errors, toasts, button text and `aria-label` values. Add them to Translation Workbench for each supported language.
- **No sentences built by concatenation.** Word order differs across languages. Use one label with placeholders and format it with a helper (`{0}` style), not `'You have ' + n + ' items'`.
- **Use locale-aware output components** for display: `lightning-formatted-number`, `-date-time`, `-name`, `-address`, `-phone`, `-time`, `-relative-date-time`. Do not format dates, numbers or currency by hand.
- **Use the user's context** from `@salesforce/i18n/lang`, `/locale`, `/dir` and `/currency` when you must branch on it. Never hardcode a currency symbol or a date pattern.
- Do not sort or compare user-facing text with plain `<` or `>`; use `localeCompare` or `Intl.Collator`.
- Plan for text expansion: translated strings are usually longer than English. Test with the longest supported language and do not size containers to the English text.

## Right-to-left (RTL)

- Support RTL if any supported language is RTL (Arabic, Hebrew and others). Check `@salesforce/i18n/dir`.
- Write CSS with **logical properties** (`margin-inline-start`, `padding-inline-end`, `text-align: start`, `inset-inline-start`) in place of left and right.
- Mirror directional icons (chevrons, back arrows) and keep non-directional ones (media controls, checkmarks).
- Do not assume reading order in JavaScript layout code, and test keyboard navigation in RTL.
- Use the `sf-skills` skill that validates LWC for right-to-left as a check (find it by function), and test visually in an RTL language.

## Testing

- Test in at least one long-text language and one RTL language, plus a non-US number, date and currency locale.
