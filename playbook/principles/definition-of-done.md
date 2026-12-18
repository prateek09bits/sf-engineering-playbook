---
title: Definition of done
applies-to: [all]
triggers: [release, done, acceptance]
last-reviewed: 2026-12-18
---

# Definition of done

A change is done only when all of these hold:

1. Every linked requirement is covered and traceable (see the project `CHECKLIST.md`).
2. Apex tests pass, assert behaviour, and cover bulk (200 records), positive, negative and
   permission cases. Coverage is at least 85% per class (the platform minimum of 75% overall is a floor, not a target).
3. LWC Jest tests pass for every component with logic.
4. `npm run lint` and `npm run prettier:verify` are clean. Code Analyzer reports no new high-severity violations.
5. Security review items in `security/crud-fls-sharing.md` are satisfied.
6. Metadata deploys cleanly to a scratch org and validates against the target org.
7. Permission sets grant access to every new object, field, class, page and tab.
8. Documentation updated: README or ADR for any new pattern or deviation.
9. Peer review approved per `principles/code-review.md`.
10. For managed packages: change confirmed upgrade-safe, and a new package version created and installed in a test org.
