---
title: Field Service
applies-to: [field-service, internal-org]
triggers: [field service, work order, service appointment, scheduling, technician, territory, mobile, offline]
last-reviewed: 2026-12-18
---

# Field Service

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

Check the `field-service-*` skills in `sf-skills` for configuration mechanics.

## Design

- Model the service domain first: work types, skills, service territories, operating hours, resources and their capacity. Most defects come from a wrong model.
- Scheduling is configuration: **scheduling policies, work rules and service objectives** drive results. Record each rule's intent in `DESIGN.md` and test with realistic data, not three sample records.
- Plan for scale: number of resources, daily appointments, optimisation runs, and territory size.
- Customisation on the scheduling objects (Service Appointment, Work Order, Assigned Resource) must be bulk-safe, since the optimiser and dispatch console update records in volume.

## Mobile and offline

- Decide what technicians must do **offline** and design for it: priming data, what is cached, and conflict handling on sync.
- Keep mobile flows and pages light. Test on real devices, poor networks and in airplane mode.
- Use permission sets for technician, dispatcher and admin personas; do not share a single set.

## Operations

- Define who owns scheduling policy changes and how they are tested before production.
- Monitor optimisation failures and unscheduled appointments; set alerts and a response owner.
