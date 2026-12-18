---
id: <cloud-id>
title: <Cloud name>
variant: <native | managed-package | both | generic>
products: [<product>, <product>]
keywords: [<requirement word>, <requirement word>]
org-signals: [object:<ApiName>, namespace:<prefix>, metadata-type:<Name>, license:<Name>]
sf-skills-keywords: [<word>, <word>]
standards: [<playbook path>, <playbook path>]
related-clouds: [<cloud-id>]
confidence: medium
last-reviewed: YYYY-MM-DD
---

# <Cloud name>

> **Structure and decisions, not volatile facts.** Names marked `Verify:` must be confirmed against the org or the
> live library before use. See `knowledge/clouds/CONVENTIONS.md`.

## What it is
<Two or three sentences: the business problem it solves and who uses it.>

## When a project involves it
<Signals in requirements that mean this cloud is in scope.>

## Files
| File | Contents |
|---|---|
| `architecture.md` | Layers, components, data flow, solution patterns, decisions |
| `configuration.md` | Licences, enablement order, settings areas, config vs code, deploy notes |
| `security-and-permissions.md` | Licences, permission sets, sharing, field security, data protection |
| `objects-and-fields.md` | Anchor objects and field groups, relationships, how to enumerate |
| `integrations-and-automation.md` | Typical integrations, APIs, events, automation choices |
| `discovery-and-audit.md` | Requirement questions, org probes, risks, acceptance checks |
