---
name: playbook-review
description: Use to check Salesforce code and metadata against the playbook standards and, when a project exists, against its requirements checklist. Use before calling work done, before a PR, or when asked to review, audit or align existing code. Reports violations by severity and requirement coverage.
metadata:
  scope: system
---

# Playbook review

Review `force-app/` changes against our standards and the project's requirements.

## Scope

- Default: the current diff (`git diff main...HEAD` plus uncommitted changes).
- If the user names files, a folder or "everything", review that instead.
- If a project is named, also use `projects/<name>/_playbook/CHECKLIST.md` and `STANDARDS.md`.
  Without a project, pick standards from `knowledge/standards/INDEX.md` by file type (cls, trigger, lwc, flow, etc.).

## Steps

1. Identify changed metadata types and load the matching playbook files. Read only those.
2. Run available automated checks first and include their output:
   `npm run lint`, `npm run prettier:verify`, `npm run test:unit`, and `sf code-analyzer run` when the
   Salesforce CLI and code analyzer plugin are installed. Say which were skipped and why.
3. Review each file against the standards. Cite the playbook file and rule for every finding.
4. If a project checklist exists, mark each `REQ-` row Covered, Partial, Missing or Untested,
   citing the file or test that proves it.

## Report format

- **Blocking**: security (CRUD/FLS, sharing, injection, secrets), governor-limit risks, data loss,
  non-upgrade-safe changes in a managed package.
- **Should fix**: standard violations, missing tests, naming.
- **Nit**: style only.

For each finding: `file:line`, what is wrong, the standard (`knowledge/standards/...`), and the fix.
Then a coverage table if a checklist exists. End with a clear verdict: ready, ready after fixes, or not ready.

## Rules

- Report only what you verified in the code. If something cannot be checked, say so.
- **Fix what is mechanical yourself** and re-run the checks: formatting, lint, naming, missing descriptions,
  missing permission-set entries. Report what you changed. Do not change behaviour, security, sharing or design
  without asking; report those instead.
- Run `playbook-lookup` yourself whenever a finding depends on a current Salesforce fact. Do not ask the user.
