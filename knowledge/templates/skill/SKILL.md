---
name: <domain>-<subject>-<verb>
description: <What it does, in the third person. Then when to use it: the situations, request wording and file types that should trigger it. Specific, one short paragraph, no angle-bracket tags.>
allowed-tools: Read Grep Glob
metadata:
  scope: user
  version: "1.0"
---

# <Skill title>

<One or two sentences: the outcome this skill produces and for whom.>

## Inputs

- <What it needs, and where to infer it from before asking the user.>

## Steps

1. **<Step name>.** <Imperative instruction. Say what to do, not background Claude already knows.>
2. **<Step name>.** <Instruction.> Check: <how to know this step worked>.
3. **Validate.** <Run the check, fix failures, run it again.>

## Output

<What the skill produces: files, a report, a verdict. Give the format.>

## Stop and ask only when

- <A blocking decision only the user can make.>
- <An irreversible or outward action (deploy to a shared org, delete, push).>
- The same step has failed twice.

## Rules

- Run `playbook-lookup` for any Salesforce fact. Do not hardcode names, limits, versions or flags.
- Never put client or project data into a reusable skill.
- <Skill-specific constraint.>
