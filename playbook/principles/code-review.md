---
title: Code review
applies-to: [all]
triggers: [pull request, review]
last-reviewed: 2026-12-18
---

# Code review

- Pull requests stay small and focused (aim for under 400 changed lines of hand-written code).
- Author runs `playbook-review` and fixes blocking findings before requesting review.
- Reviewer checks, in order: security, correctness and bulk safety, tests, design fit, naming and style.
- One approval from someone other than the author is required. Security-sensitive changes
  (sharing, `without sharing`, `@AuraEnabled`, `@RestResource`, callouts, permission sets) need a second reviewer.
- Generated metadata (profiles, layouts) must be reviewed as diffs, not skimmed.
- Squash merge to `main` with a message that references the ticket.
- Deviations from the playbook are accepted only with a written reason in the PR and, if lasting, an ADR in `docs/adr/`.
