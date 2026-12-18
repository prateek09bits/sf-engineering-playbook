---
title: Code review
applies-to: [all]
triggers: [pull request, review]
last-reviewed: 2026-12-18
---

# Code review

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

- Pull requests stay small and focused (under `pr-max-lines` in `knowledge/standards/POLICY.md` of hand-written code).
- Author runs `playbook-review` and fixes blocking findings before requesting review.
- Reviewer checks, in order: security, correctness and bulk safety, tests, design fit, naming and style.
- One approval from someone other than the author is required. Security-sensitive changes
  (sharing, `without sharing`, `@AuraEnabled`, `@RestResource`, callouts, permission sets) need a second reviewer.
- Generated metadata (profiles, layouts) must be reviewed as diffs, not skimmed.
- Squash merge to `main` with a message that references the ticket.
- Deviations from the playbook are accepted only with a written reason in the PR and, if lasting, an ADR in `docs/adr/`.
