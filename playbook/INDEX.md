# Playbook index

Skills select standards from this table by matching `applies-to` and `triggers`. Each standard file
repeats these tags in its frontmatter. When you add a standard, add a row here.

`applies-to` values: `all`, `managed-package`, `internal-org`, `integration`, `experience-cloud`,
by metadata type `apex`, `lwc`, `flow`, `data-model`, and by product area `agentforce`, `omnistudio`,
`field-service`.

Every standard carries `last-reviewed` in its frontmatter. A standard not reviewed in 12 months is
stale: confirm it against current Salesforce documentation before relying on it. See
`docs/CONTRIBUTING.md` and `playbook/CHANGELOG.md`.

| File | Applies to | Triggers (keywords in requirements) |
|---|---|---|
| principles/naming-conventions.md | all | naming, new component, new object |
| principles/definition-of-done.md | all | release, done, acceptance |
| principles/code-review.md | all | pull request, review |
| apex/trigger-framework.md | apex | trigger, before insert, after update, record-triggered |
| apex/bulkification-and-governor-limits.md | apex | bulk, data load, volume, batch, limits |
| apex/service-selector-layering.md | apex | service, query, selector, business logic |
| apex/error-handling-logging.md | apex | error, exception, logging, retry |
| apex/async-apex.md | apex | batch, queueable, scheduled, async, callout from trigger |
| lwc/component-standards.md | lwc, experience-cloud | component, screen, UI, lightning web component |
| lwc/accessibility-and-slds.md | lwc, experience-cloud | accessibility, WCAG, SLDS, styling, portal |
| flows/flow-vs-apex.md | flow, apex | automation, process, approval, record-triggered flow |
| flows/flow-standards.md | flow | flow, screen flow, fault path |
| data-model/objects-fields-sharing.md | data-model, all | object, field, relationship, record type, sharing, OWD |
| integration/callouts-and-named-credentials.md | integration | REST, SOAP, callout, external system, API, OAuth |
| integration/events-and-cdc.md | integration | platform event, change data capture, streaming, event-driven |
| security/crud-fls-sharing.md | all | security, permission, profile, FLS, sharing, with sharing |
| security/secrets-and-appexchange-review.md | managed-package, integration | secret, credential, AppExchange, security review |
| managed-package/packaging-2gp.md | managed-package | package, namespace, 2GP, ISV, AppExchange, version |
| managed-package/upgrade-safe-changes.md | managed-package | upgrade, subscriber, global, backward compatible |
| devops/branching-and-ci-cd.md | all | CI, CD, pipeline, branch, release, deploy |
| devops/scratch-orgs.md | all | scratch org, sandbox, environment, dev hub |
| testing/apex-testing.md | apex | test, coverage, test data |
| testing/lwc-jest.md | lwc | jest, unit test, component test |
| principles/documentation.md | all | documentation, readme, runbook, ADR, handover |
| apex/logging-framework.md | apex | logging, log, debug, monitoring, audit |
| data-model/data-migration.md | data-model, internal-org, managed-package | migration, data load, import, historical data, cutover, bulk api |
| data-model/reporting-and-analytics.md | data-model, internal-org, managed-package | report, dashboard, analytics, KPI, CRM Analytics, Tableau |
| devops/release-management.md | all | release, hotfix, rollback, versioning, change management |
| agentforce/agentforce-and-ai.md | agentforce, internal-org, managed-package, experience-cloud | agentforce, agent, AI, prompt, Einstein, topic, action, LLM |
| omnistudio/omnistudio.md | omnistudio, internal-org, experience-cloud | omnistudio, omniscript, flexcard, integration procedure, datamapper, Vlocity, industries |
| field-service/field-service.md | field-service, internal-org | field service, work order, service appointment, scheduling, technician, territory, offline |

Project type presets: `project-types/managed-package.md`, `internal-org.md`, `integration.md`,
`experience-cloud.md`. Each lists which standards always apply and the questions to answer before design.
