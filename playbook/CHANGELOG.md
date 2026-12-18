# Playbook changelog

Versioning of the playbook (`playbook/VERSION`): **major** = a standard removed or a rule that makes
existing compliant code non-compliant; **minor** = new standard or new rule; **patch** = wording, fixes,
review-date refreshes. Downstream projects compare their copy's `VERSION` with this one
(`scripts/repo/update-in-project.sh`).

## 0.4.0 - 2026-12-18
- Added `playbook/POLICY.md`: our own targets (coverage, bulk test size, PR size, class size, debounce, review period) in one place; standards refer to them by key.
- Removed stored platform facts (governor limits, timeouts, retention window, minimum coverage, data-skew threshold, SLDS colour proportions) from the standards. They are now looked up live.
- Removed hardcoded sf-skills skill names from standards and skills; skills are found by function.
- `playbook-lookup` now discovers its sources at run time (installed sf-skills, latest sf-skills on GitHub, web search, the org) and also covers limits, API versions and CLI syntax.
- Added the "Rules, not facts" notice to every standard.

## 0.3.0 - 2026-12-18
- Added 12 LWC and UI standards: lifecycle and rendering, shadow DOM and CSS scoping, SLDS 2 and theming,
  events and communication, data access, templates and directives, navigation and platform APIs,
  performance, UI error handling, LWC security, i18n and RTL, Aura migration and TypeScript.
- Added the `playbook-lookup` skill: component, attribute, hook and platform facts are fetched on demand
  from `sf-skills` (installed or latest on GitHub), not stored in the playbook.
- Every LWC standard now carries a "rules, not facts" notice.
- Policy: the playbook stores rules and decisions only; versioned facts are looked up (see CONTRIBUTING).

## 0.2.0 - 2026-12-18
- Added standards: `principles/documentation`, `apex/logging-framework`, `data-model/data-migration`,
  `data-model/reporting-and-analytics`, `devops/release-management`, `agentforce/agentforce-and-ai`,
  `omnistudio/omnistudio`, `field-service/field-service`.
- Added `last-reviewed` to every standard.
- Project-type presets now point to the new standards.
- Added this changelog and `VERSION`.

## 0.1.0 - 2026-12-17
- Initial playbook: principles, apex, lwc, flows, data model, integration, security, managed package,
  devops, testing, and four project-type presets.
