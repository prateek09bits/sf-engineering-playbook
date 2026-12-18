# Playbook changelog

Versioning of the playbook (`playbook/VERSION`): **major** = a standard removed or a rule that makes
existing compliant code non-compliant; **minor** = new standard or new rule; **patch** = wording, fixes,
review-date refreshes. Downstream projects compare their copy's `VERSION` with this one
(`scripts/repo/update-in-project.sh`).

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
