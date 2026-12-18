---
title: Playbook policy values
applies-to: [all]
triggers: [policy, target, threshold, coverage, pull request size, debounce, review period]
last-reviewed: 2026-12-18
---

# Playbook policy values

These are **our own choices**, kept in one place. Standards refer to them by key and never repeat the
number, so changing a value here changes it everywhere.

They are not Salesforce facts. Platform facts (governor limits, timeouts, API versions, minimum coverage,
retention windows, component attributes, CLI flags) are **looked up live**, not stored here: use the
`playbook-lookup` skill, or read them from the org (see that skill).

| Key | Value | Meaning | Used in |
|---|---|---|---|
| `apex-coverage-target` | 85% | Minimum Apex test coverage per class that we require. The platform has its own lower minimum for deployment. | `testing/apex-testing.md`, `principles/definition-of-done.md`, `managed-package/packaging-2gp.md` |
| `lwc-coverage-target` | 80% | Minimum Jest coverage for LWC components that contain logic. | `testing/lwc-jest.md` |
| `bulk-test-records` | 200 | Records used in bulk tests. Must be at least one full trigger batch; confirm the current batch size. | `apex/bulkification-and-governor-limits.md`, `apex/trigger-framework.md`, `testing/apex-testing.md`, `principles/definition-of-done.md` |
| `pr-max-lines` | 400 | Soft ceiling on changed lines of hand-written code in a pull request. | `principles/code-review.md` |
| `max-class-lines` | 500 | Soft ceiling on the size of an Apex class before it should be split. | `apex/service-selector-layering.md` |
| `ui-debounce-ms` | 300 | Delay before a search-as-you-type input triggers a data call. | `lwc/data-access.md`, `lwc/performance.md` |
| `standard-review-months` | 12 | Longest time a standard may go without review (`last-reviewed`). | `INDEX.md`, `docs/CONTRIBUTING.md` |

## Changing a value

1. Edit the value here.
2. Add a line to `playbook/CHANGELOG.md` (a tighter value is a **major** change, a looser one is **minor**).
3. Projects that copied the playbook pick it up with `scripts/repo/update-in-project.sh`.

Do not paste these numbers into other standards. Refer to the key.
