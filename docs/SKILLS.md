# Skills: system and user

Every skill is either a **system** skill or a **user** skill. They are kept apart so that updating the playbook never
touches what a user built, and so a user's skills never get mixed into the playbook's.

| | System skills | User skills |
|---|---|---|
| **Owner** | The playbook | The person or project that made it |
| **Name** | `playbook-<verb>-<object>` | Anything **without** the `playbook-` prefix |
| **`metadata.scope`** | `system` | `user` |
| **Location** | `.claude/skills/<name>/` in the playbook repo | `~/.claude/skills/<name>/` (personal, every project; **the default**), or `.claude/skills/<name>/` in a project when it is specific to that project and shared with its team |
| **Updated by** | `tools/update-in-project.sh` | Never by the installer or updater |
| **Copied to other projects** | Yes, by `install-into-project.sh` | No |
| **Created with** | Maintainers, through `playbook-skill-create` (then a changelog entry) | `playbook-skill-create` (the default) |

## Why not separate folders

Claude Code finds a skill only at `.claude/skills/<name>/SKILL.md`, one level deep (project) or
`~/.claude/skills/<name>/SKILL.md` (personal). A skill inside `.claude/skills/system/` or `.claude/skills/user/`
would not load. So the split is made by **scope, name prefix and location**, and checked by a script.

## Rules (enforced by `node tools/skills-check.js`)

- Every skill declares `metadata.scope: system` or `metadata.scope: user`.
- `system` skills are named `playbook-...`. `user` skills are not.
- The installer and updater only manage `playbook-*` skills, and they skip a target skill whose scope is `user`,
  even if its name collides.
- A user skill never contains client data if it is meant to be reused, and never overwrites a system skill.

## Choosing a location for a user skill

- **Personal** (`~/.claude/skills/`), **the default**: your own workflow, useful in every project, and it never touches
  a repo. Validate it with `node tools/skills-check.js ~/.claude/skills`.
- **Project** (`.claude/skills/` in the project): only when the skill is specific to that project and the team should
  have it.

## See what you have

`node tools/skills-check.js --list` prints the project's skills grouped as system and user.
