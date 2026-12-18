---
title: Branching and CI/CD
applies-to: [all]
triggers: [CI, CD, pipeline, branch, release, deploy]
last-reviewed: 2026-12-18
---

# Branching and CI/CD

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

- **Trunk-based with short-lived branches.** `main` is always releasable. Branch from `main` (`feature/`, `fix/`, `chore/`), merge by pull request, squash.
- Every PR runs: Prettier check, ESLint, LWC Jest, and (when a Dev Hub or CI org is configured) a **validate-only deploy** with `RunLocalTests` or `RunRelevantTests` where supported. See `.github/workflows/validate.yml`.
- Merging to `main` deploys to the integration sandbox (or creates a beta package version for managed packages).
- Production deploys are manual or approval-gated, use a validated deploy (`sf project deploy quick`) where possible, and have a rollback plan.
- **Delta deploys** (changed metadata only) for speed in large orgs, with a periodic full validate.
- Use the **Salesforce CLI** (`sf`), not the retired `sfdx` force commands.
- Pin tool versions (Node, CLI, plugins) in CI. Cache `node_modules`.
- Secrets in the CI secret store only. See `security/secrets-and-appexchange-review.md`.
- Destructive changes go in an explicit `destructiveChanges.xml` reviewed in the PR.
- Tag releases (`v1.4.0`) and keep a changelog.
- Managed packages: CI builds the package version and installs it into a test org before promotion.
