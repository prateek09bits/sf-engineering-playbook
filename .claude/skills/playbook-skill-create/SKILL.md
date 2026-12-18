---
name: playbook-skill-create
description: Use when asked to create, add, scaffold or improve a skill, or when requirements, an audit or a repeated task show a workflow that no existing skill covers. Works out what the skill must do from the requirements (any files, any format), checks whether a skill, standard or script already covers it, then builds a new skill from the template following current skill-authoring best practices, validates it, and tests its triggers.
metadata:
  scope: system
---

# Playbook skill create

Turn a requirement into a well-formed skill. Work end to end yourself; ask only what is genuinely blocking.

## 1. Capture the requirement

From whatever you were given (documents in any layout, a conversation, an audit), write down in a few lines:
the **outcome**, the **situations that should trigger it**, the **inputs** and where to find them, the **output**, the
**boundaries** (what it must not do), and how to **check success**. Infer first. Ask only if the purpose itself is
unclear. If the input describes several repeatable workflows, list them and build one skill per workflow.

## 2. Pick the right artifact

| The need is | Build |
|---|---|
| A multi-step workflow that needs judgment | A **skill** (this skill) |
| What a cloud or product is made of | A cloud folder: `playbook-cloud-build` |
| A rule or decision we enforce | A **standard** under `knowledge/standards/` (add to its frontmatter; see `knowledge/standards/INDEX.md`) |
| A deterministic, repeatable computation or check | A **script** in `scripts/`, called by a skill |
| Already covered | **Extend** the existing one; do not duplicate |

## 3. Check what already exists

Search our skills (`.claude/skills/`), `knowledge/standards/INDEX.md`, and the `sf-skills` library through `playbook-lookup`
(installed, cloned or on GitHub; match by what a skill does). If an upstream skill already does the job, make a
thin skill that calls it **by function** and adds only our rules. Never copy an upstream skill into this repo.

## 4. Check current authoring guidance

Run `playbook-lookup` for current skill-authoring best practices (Anthropic's skill documentation, and how the
`sf-skills` library structures its skills). Where they differ from the list below, follow the current guidance and
say so.

## 5. Design it

- **Scope, name and location** (see `docs/SKILLS.md`). Every skill is `system` or `user`.
  - **user** is the default for anything you create. Name it **without** the `playbook-` prefix, following the library
    convention `<domain>-<subject>-<verb>`; set `metadata.scope: user`. **Put it in `~/.claude/skills/<name>/` by default**
    (personal, works in every project, and never touches any repo); create the folder if it does not exist. Use
    `.claude/skills/<name>/` in a project only when the user says the skill is specific to that project and the team
    should share it. The playbook installer and updater never overwrite it either way.
  - **system** only when the request is to add a skill to the playbook itself. Name it `playbook-<verb>-<object>`,
    set `metadata.scope: system`.
  - Names use lowercase letters, digits and hyphens, at most 64 characters, no reserved words.
- **Description:** third person; say **what it does and when to use it**; include the words a user or a requirement
  would use; at most 1,024 characters; no angle-bracket tags. This is what triggers the skill, so write it first.
- **Body:** short. Only what Claude does not already know. Imperative numbered steps, each with a way to check it
  worked. Aim well under 500 lines.
- **Progressive disclosure:** put depth in `references/` (one level deep, with a contents list at the top of long
  files) and deterministic or fragile steps in `scripts/`. Say whether to run a script or read it.
- **Freedom:** exact commands for fragile steps; guidance and criteria where judgment is needed.
- **Facts:** no hardcoded project names, limits, versions, flags or product names. Discover them from the repo and
  org, or run `playbook-lookup`.
- **Autonomy:** follow `CLAUDE.md`: do the work, and stop only for a blocking business decision, an exception to a
  standard, an irreversible or outward action, or the same step failing twice.
- **Safety:** read-only by default; set `allowed-tools` to the minimum; no secrets; no client data in a reusable skill.
- **Consistency:** one term per concept; forward slashes in paths; nothing time-sensitive.

## 6. Build it

Copy `knowledge/templates/skill/SKILL.md` to the chosen location and fill every placeholder, including `metadata.scope`. Add `references/` or
`scripts/` only when they earn their place. Scripts must be deterministic and have no network use unless the task
needs it.

## 7. Validate

Run `node tools/skills-check.js ~/.claude/skills` for a personal skill (the default), or `node tools/skills-check.js` for
a project skill. Fix every error and read every warning. Run it again until clean.

## 8. Test the triggers

Write three prompts that **should** trigger the skill and two similar ones that **should not**. Read the description
against each and decide whether it would select the skill correctly. Tighten the description until all five come out
right. Then dry-run the steps on a small realistic example, and run any script you added.

## 9. Register

- **user skill:** a personal skill needs no registration (it is yours, not the repo's). A project-level skill is listed in
  that project's `CLAUDE.md` skills table. Neither is part of the playbook, so there is no changelog entry.
- **system skill:** add it to the skills table in `CLAUDE.md`, add a line to `knowledge/standards/CHANGELOG.md` and bump
  `knowledge/standards/VERSION` (minor). The playbook installer then copies it to other projects.

## 10. Report

Name, what triggers it, files created, validation result, trigger-test result, and anything left to confirm.

## Rules

- Do not create a skill that duplicates an existing one or an upstream one.
- Keep reusable skills free of client and project data and of hardcoded Salesforce facts.
- If the requirement is really a rule or a cloud profile, build that instead and say why.
