---
title: Definition of done
applies-to: [all]
triggers: [release, done, acceptance]
last-reviewed: 2026-12-18
---

# Definition of done

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

A change is done only when all of these hold:

1. Every linked requirement is covered and traceable (see the project `CHECKLIST.md`).
2. Apex tests pass, assert behaviour, and cover bulk (`bulk-test-records` in `knowledge/standards/POLICY.md`), positive, negative and
   permission cases. Coverage meets `apex-coverage-target` per class (the platform minimum is a floor, not a target; look up the current minimum).
3. LWC Jest tests pass for every component with logic.
4. `npm run lint` and `npm run prettier:verify` are clean. Code Analyzer reports no new high-severity violations.
5. Security review items in `security/crud-fls-sharing.md` are satisfied.
6. Metadata deploys cleanly to a scratch org and validates against the target org.
7. Permission sets grant access to every new object, field, class, page and tab.
8. Documentation updated: README or ADR for any new pattern or deviation.
9. Peer review approved per `principles/code-review.md`.
10. For managed packages: change confirmed upgrade-safe, and a new package version created and installed in a test org.
