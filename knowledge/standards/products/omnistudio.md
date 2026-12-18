---
title: OmniStudio
applies-to: [omnistudio, internal-org, experience-cloud]
triggers: [omnistudio, omniscript, flexcard, integration procedure, datamapper, dataraptor, vlocity, industries]
last-reviewed: 2026-12-18
---

# OmniStudio

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

Check the `omnistudio-*` skills in `sf-skills` for generation and deployment mechanics.

## Decide first

- Confirm the **runtime**: OmniStudio on the Salesforce platform (standard runtime) or the older Vlocity managed-package runtime. Standards, metadata format and deploy tooling differ. Record it in `DESIGN.md`.
- Confirm Industries licensing and which clouds are in scope.
- Use OmniStudio where guided, multi-step, data-heavy experiences or industry data models justify it. A simple form is a Screen Flow or an LWC, per `flows/flow-vs-apex.md`.

## Component roles

| Component | Use for | Avoid |
|---|---|---|
| OmniScript | Guided user journeys | Heavy server logic or loops in the script |
| Integration Procedure | Server-side orchestration, callouts, multiple data steps in one call | UI concerns |
| DataMapper | Read, transform and write data declaratively | Complex branching; use an Integration Procedure or Apex |
| FlexCard | Compact, data-driven UI | Long forms |
| Callable Apex | Logic that declarative steps cannot express | Putting business rules in several places |

## Rules

- Keep logic server-side in Integration Procedures. One call per screen step where possible.
- Name by type, area and purpose (`IP_Invoice_Create`, `OS_Claim_Intake`). Types and sub-types must be unique and meaningful.
- Only one version active at a time; version on change instead of editing an active component. Keep a change note on each version.
- External calls use Named Credentials (see `integration/callouts-and-named-credentials.md`).
- Respect the security standards: guard data access in Apex and permission sets, not only by hiding UI.
- Deploy components and their dependencies together; test in a scratch or sandbox from the deployed metadata, not from the authoring org.
- Accessibility and testing: follow `lwc/accessibility-and-slds.md`; use the preview tools and written test scripts for each journey.
