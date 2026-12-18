---
name: playbook-intake
description: Start here when the user gives a project name, a scope, or a folder or files of requirements (BRD, user stories, specs, meeting notes, spreadsheets, PDFs) for a Salesforce project. Reads everything, extracts numbered requirements, classifies the project type, selects the matching playbook standards, and lists gaps. Produces SCOPE.md, STANDARDS.md and GAPS.md, closes what it can on its own, and continues into playbook-design unless a business decision is genuinely blocking.
metadata:
  scope: system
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
4. **Classify.** Pick project type from `knowledge/standards/presets/` (managed-package, internal-org,
   integration, experience-cloud). A project can be more than one. Note Salesforce clouds, namespace
   needs, expected data volumes and external systems.
   **Match the requirements to clouds:** read `knowledge/clouds/README.md` and compare the requirements' words with each
   cloud's keywords. If a needed cloud has no folder yet, run `playbook-cloud-build` yourself (it infers the cloud and
   whether the work is native/unmanaged or a managed package from the requirements, and asks only what is missing).
   Read the matched cloud folders; they shape the standards, gaps and design questions.
5. **Select standards.** Read `knowledge/standards/INDEX.md`. Match requirement types and keywords to each
   file's `applies-to` and `triggers`. Read only the matched files. Always include `principles/`.
6. **Find gaps.** Compare against `knowledge/standards/presets/<type>.md` "Questions to answer before
   design". Add anything contradictory, missing or ambiguous in the requirements. Each gap is a
   question with why it matters and a suggested default. **Try to close each gap yourself first:** if it is a
   platform fact, run `playbook-lookup`; if the project type or the requirements imply a sensible default, apply it
   and record it as an assumption in `SCOPE.md`. Only what you cannot close stays a gap.
7. **Write outputs** to `projects/<name>/_playbook/` using the files in `knowledge/templates/structured-project/`:
   - `SCOPE.md`: project type, clouds, extracted requirements, unread files, assumptions.
   - `STANDARDS.md`: each selected playbook file and the requirement IDs that triggered it.
   - `GAPS.md`: numbered questions, each marked blocking or non-blocking.

## Rules

- Never modify or move the user's original documents. Write only to `_playbook/`.
- Do not invent business rules. A gap about a business decision with no sensible default (who may approve,
  a pricing rule, who owns the data) is **blocking**. Resolve everything else yourself with a documented default.
- Run `playbook-lookup` yourself whenever a step needs a Salesforce fact (limit, API, version, CLI flag). Do not ask
  the user for it and do not guess.
- Do not start code here; design follows.

## Finish

Summarise in a few lines: requirement count, project type, standards selected, blocking gap count.
If there are **no blocking gaps**, continue straight into `playbook-design` without waiting, and list the
assumptions you made in your summary so the user can object. If there are blocking gaps, stop and ask **only those**
questions, never the non-blocking ones.
