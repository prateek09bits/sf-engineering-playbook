---
name: playbook-intake
description: Start here when the user gives a project name, a scope, or a folder or files of requirements (BRD, user stories, specs, meeting notes, spreadsheets, PDFs) for a Salesforce project. Reads everything, extracts numbered requirements, classifies the project type, selects the matching playbook standards, and lists gaps. Produces SCOPE.md, STANDARDS.md and GAPS.md, then stops for human approval.
---

# Playbook intake

Turn raw requirements into a scoped, standards-aligned starting point. Do not design or build here.

## Inputs

- A project name, and either a folder under `projects/<name>/` or any path the user gives.
- Layout is not fixed. Scan recursively. Do not require a `requirements/` subfolder.
- If only a name or a short description is given and no documents exist, treat the description as the
  requirements and say so.

## Steps

1. **Locate and list** every file in the input. Read md, txt, csv, docx, pdf, xlsx and images.
   For docx, pdf and xlsx use the matching document skill or convert to text first.
   If a file cannot be read, list it as unread in `SCOPE.md`. Never skip silently.
2. **Delegate large inputs.** If the input is more than roughly 10 files or very long, read it in a
   subagent that returns a structured summary, so the main context stays free.
3. **Extract requirements.** Give each an ID (`REQ-001`, ...) with: source file and location,
   actor, statement, and type (functional, data, integration, security, reporting, non-functional).
   Quote or tightly paraphrase. Do not embellish.
4. **Classify.** Pick project type from `playbook/project-types/` (managed-package, internal-org,
   integration, experience-cloud). A project can be more than one. Note Salesforce clouds, namespace
   needs, expected data volumes and external systems.
5. **Select standards.** Read `playbook/INDEX.md`. Match requirement types and keywords to each
   file's `applies-to` and `triggers`. Read only the matched files. Always include `principles/`.
6. **Find gaps.** Compare against `playbook/project-types/<type>.md` "Questions to answer before
   design". Add anything contradictory, missing or ambiguous in the requirements. Each gap is a
   question with why it matters and a suggested default.
7. **Write outputs** to `projects/<name>/_playbook/` using the files in `templates/project/`:
   - `SCOPE.md`: project type, clouds, extracted requirements, unread files, assumptions.
   - `STANDARDS.md`: each selected playbook file and the requirement IDs that triggered it.
   - `GAPS.md`: numbered questions, each marked blocking or non-blocking.

## Rules

- Never modify or move the user's original documents. Write only to `_playbook/`.
- Do not guess business rules to fill gaps. Ask.
- Do not start design or code.

## Finish

Summarise in a few lines: requirement count, project type, standards selected, blocking gap count.
Then **stop and ask the user to answer `GAPS.md` and approve `SCOPE.md`**. Next skill: `playbook-design`.
