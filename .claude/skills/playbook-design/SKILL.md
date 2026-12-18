---
name: playbook-design
description: Use after playbook-intake (which continues here by itself when nothing is blocking), or when asked to design. Produces the solution design (data model, Apex vs Flow vs LWC split, integrations, security, packaging), a per-requirement checklist and an ordered build plan, all aligned to the playbook standards. Hands off to the build on its own; stops only for a blocking decision, an exception to a standard, or an irreversible action.
metadata:
  scope: system
---

# Playbook design

Convert the scope into a design and a build plan that follow our standards.

## Preconditions

- `projects/<name>/_playbook/SCOPE.md`, `STANDARDS.md`, `GAPS.md` exist.
- No **blocking** gap is open. Non-blocking gaps are already resolved as assumptions in `SCOPE.md`; use them.
  If a blocking gap is open, stop and ask only that.

## Preflight: Salesforce platform skills

The build step depends on the standard `forcedotcom/sf-skills` library. Before designing, make sure it is available:
as skills installed in this session, or as the clone in `./sf-skills` (found by `playbook-lookup`). If there is neither,
clone it yourself (`playbook-lookup` says how; it is gitignored) and carry on. Design around what the library offers.
A skill that exists only in the clone is not auto-loaded: read its `SKILL.md` and follow it.

## Steps

1. Re-read `SCOPE.md`, the answered `GAPS.md`, and every playbook file listed in `STANDARDS.md`. Also read the
   `knowledge/clouds/<id>/` folders for the clouds in scope (architecture, security and permissions, objects and fields).
2. Inspect what already exists in `force-app/` (and `sfdx-project.json`) so the design extends it
   rather than duplicating it.
3. Write `DESIGN.md` from `knowledge/templates/structured-project/DESIGN.md`:
   - Data model: objects, fields, relationships, record types, sharing model.
   - Automation split per requirement: Flow vs Apex vs LWC, justified by
     `knowledge/standards/flows/flow-vs-apex.md`.
   - UI (when there is any): per screen, the surface (App Builder, Flow, Experience Cloud, mobile), the
     base components proposed, and the data access pattern. Look the components up with `playbook-lookup`
     (do not choose from memory), and apply `knowledge/standards/lwc/*`.
   - Integrations: direction, pattern, auth, error and retry handling.
   - Security: permission sets, CRUD/FLS and sharing approach.
   - Packaging and versioning, when project type is managed-package.
   - Exceptions: any deviation from a playbook standard, with reason.
4. Write `CHECKLIST.md`: one row per `REQ-` ID, with design element, test approach and the standards
   that apply. This is the traceability matrix used by `playbook-review`.
5. Write `BUILD-PLAN.md`: ordered, small tasks. Each names the requirement IDs, the sf-skills skill to
   use and the standards to follow. Choose the sf-skills skill by what it does, from the skills actually
   available (installed in this session, or read from the `./sf-skills` clone; for example one that generates Apex, one for custom objects, one for Flows,
   one for permission sets). Upstream renames skills, so match by what a skill does, never by a remembered
   name. If no installed skill fits a task, say so in the plan instead of inventing a name.
   Order: data model, security, backend logic, UI, integration, tests, deployment.

## Rules

- Every requirement appears in `CHECKLIST.md`. Mark any that the design does not cover as
  `UNCOVERED` rather than dropping it.
- This step generates no code or metadata; the build follows it.
- Run `playbook-lookup` yourself whenever the design needs a Salesforce fact. Never guess it or ask the user.

## Finish

Summarise the design in a few lines and list the exceptions and assumptions. **Continue into the build** by
following `BUILD-PLAN.md`, unless one of these is true, in which case stop and ask:

- the design needs an **exception to a playbook standard**;
- a requirement is **UNCOVERED**;
- a step is **irreversible or outward**: deploying to a shared or production org, deleting data or metadata,
  pushing, or sending anything off this machine;
- you failed the same step twice.
