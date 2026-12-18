---
name: playbook-design
description: Use after playbook-intake, once the user has answered GAPS.md and approved SCOPE.md. Produces the solution design (data model, Apex vs Flow vs LWC split, integrations, security, packaging), a per-requirement checklist and an ordered build plan, all aligned to the playbook standards. Stops for human approval before any code is written.
---

# Playbook design

Convert approved scope into a design and a build plan that follow our standards.

## Preconditions

- `projects/<name>/_playbook/SCOPE.md`, `STANDARDS.md`, `GAPS.md` exist.
- The user has answered blocking gaps. If blocking gaps remain open, stop and ask. Do not assume.

## Preflight: Salesforce platform skills

The build step depends on the standard `forcedotcom/sf-skills` library. Before designing, check that
Salesforce platform skills are available in this session (for example an Apex generation skill or a
custom-object generation skill appears in the available skills list). If none are, stop and point
the user to `docs/SETUP.md` (install the `salesforce` marketplace, or clone the repo). Do not design
around skills that are not installed.

## Steps

1. Re-read `SCOPE.md`, the answered `GAPS.md`, and every playbook file listed in `STANDARDS.md`.
2. Inspect what already exists in `force-app/` (and `sfdx-project.json`) so the design extends it
   rather than duplicating it.
3. Write `DESIGN.md` from `templates/project/DESIGN.md`:
   - Data model: objects, fields, relationships, record types, sharing model.
   - Automation split per requirement: Flow vs Apex vs LWC, justified by
     `playbook/flows/flow-vs-apex.md`.
   - UI (when there is any): per screen, the surface (App Builder, Flow, Experience Cloud, mobile), the
     base components proposed, and the data access pattern. Look the components up with `playbook-lookup`
     (do not choose from memory), and apply `playbook/lwc/*`.
   - Integrations: direction, pattern, auth, error and retry handling.
   - Security: permission sets, CRUD/FLS and sharing approach.
   - Packaging and versioning, when project type is managed-package.
   - Exceptions: any deviation from a playbook standard, with reason.
4. Write `CHECKLIST.md`: one row per `REQ-` ID, with design element, test approach and the standards
   that apply. This is the traceability matrix used by `playbook-review`.
5. Write `BUILD-PLAN.md`: ordered, small tasks. Each names the requirement IDs, the sf-skills skill to
   use and the standards to follow. Choose the sf-skills skill by what it does, from the skills actually
   installed in this session (for example one that generates Apex, one for custom objects, one for Flows,
   one for permission sets). Upstream renames skills, so match by what a skill does, never by a remembered
   name. If no installed skill fits a task, say so in the plan instead of inventing a name.
   Order: data model, security, backend logic, UI, integration, tests, deployment.

## Rules

- Every requirement appears in `CHECKLIST.md`. Mark any that the design does not cover as
  `UNCOVERED` rather than dropping it.
- No code or metadata is generated in this step.

## Finish

Summarise the design in a few lines and list the exceptions. **Stop and ask the user to approve
`DESIGN.md` and `BUILD-PLAN.md`** before any build starts.
