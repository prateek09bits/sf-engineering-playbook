---
title: Aura migration and TypeScript
applies-to: [lwc, experience-cloud, internal-org]
triggers: [aura, migration, legacy, visualforce, typescript, lightning component, modernise, vf]
last-reviewed: 2026-12-18
---

# Aura migration and TypeScript

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

## Aura to LWC

Use the Aura-to-LWC and legacy-component migration skills in `sf-skills` for the mechanical conversion (find them by function in the installed skills). These are our decisions:

- **New UI is LWC.** Do not create new Aura components or Visualforce pages unless a platform feature requires it, and record the reason in `DESIGN.md`.
- **Migrate when you touch it**, in small slices, not as a big-bang rewrite. A component that works and is not changing stays as it is.
- **Direction of nesting:** an LWC can be used inside an Aura component, but an Aura component cannot be used inside an LWC. Migrate from the leaves upwards, or wrap the migrated LWC in an Aura shell until the parent moves.
- **Map the concepts:**

| Aura | LWC |
|---|---|
| Component events and application events | `CustomEvent`, or LMS for application-wide messages |
| `force:recordData` | LDS wire adapters and record forms |
| Aura attributes | `@api` properties and private fields |
| Server-side controller call | `@wire` or imperative Apex |
| Visualforce page | LWC in a Lightning page, with `lightning-navigation` for links |

- Keep tests: write Jest tests for the new LWC and compare behaviour with the old component before retiring it.
- Retire the old component and clean up the metadata only after every consumer has moved.

## TypeScript

- TypeScript for LWC is an evolving capability. Adopt it only after confirming current platform and tooling support for the target API version and surfaces, and agree it **once per repo** in an ADR.
- If adopted: type `@api` properties and event `detail` shapes, keep the compile step in CI, and keep the build output deployable.
- If not adopted, plain JavaScript with JSDoc types on `@api` members is the default.
- The `sf-skills` skill for migrating LWC to TypeScript applies when we adopt it (find it by function).
