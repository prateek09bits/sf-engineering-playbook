---
title: Agentforce and AI features
applies-to: [agentforce, internal-org, managed-package, experience-cloud]
triggers: [agentforce, agent, ai, prompt, einstein, copilot, topic, action, llm]
last-reviewed: 2026-12-18
---

# Agentforce and AI features

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

This area changes quickly. Check the current Salesforce documentation and the `agentforce-*` skills in `sf-skills` before design, and record the platform versions assumed in `DESIGN.md`.

## Design

- Define the agent's **job, audience and boundaries** in one paragraph before building. State what it must refuse or hand off.
- Keep **topics narrow** with clear scope and instructions; many overlapping topics cause wrong routing.
- Prefer **deterministic actions** (Flow, Apex invocable) for anything that changes data or follows business rules. The model chooses and phrases; the platform executes.
- Actions take typed inputs, validate them, and return only what the agent needs. Apply `security/crud-fls-sharing.md` inside every action.
- Always provide a **human escalation path** for requests the agent cannot or should not complete.

## Security and trust

- The agent's running user gets **least privilege** through a dedicated permission set. Never run an agent as an admin.
- Ground responses in org data through approved retrieval; do not paste sensitive records into prompts or instructions.
- Keep PII and secrets out of prompt templates and logs. Use the platform's trust and masking features and confirm they are enabled.
- Treat user input as untrusted: expect prompt injection, and do not give actions more power than the least-trusted caller should have.

## Quality

- Build an **evaluation set** of realistic and adversarial utterances with expected topic, action and outcome. Run it for every change and keep results.
- Test happy paths, ambiguous requests, out-of-scope requests, and attempts to bypass instructions.
- Version agents and prompts like code: deployed by metadata, reviewed in PRs, tested before activation.
- Monitor in production (conversation review, failure and escalation rates) and set an owner and a review cadence.
