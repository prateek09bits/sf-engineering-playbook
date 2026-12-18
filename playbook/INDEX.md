# Playbook index

Skills select standards from this table by matching `applies-to` and `triggers`. Each standard file
repeats these tags in its frontmatter. When you add a standard, add a row here.

`applies-to` values: `all`, `managed-package`, `internal-org`, `integration`, `experience-cloud`,
by metadata type `apex`, `lwc`, `flow`, `data-model`, and by product area `agentforce`, `omnistudio`,
`field-service`.

Every standard carries `last-reviewed` in its frontmatter. A standard not reviewed within `standard-review-months` (`playbook/POLICY.md`) is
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
| lwc/lifecycle-and-rendering.md | lwc, experience-cloud | lifecycle, connectedCallback, renderedCallback, rerender, reactivity |
| lwc/shadow-dom-and-styling.md | lwc, experience-cloud | shadow dom, light dom, slot, css scope, host, render-mode |
| lwc/slds2-and-theming.md | lwc, experience-cloud | slds 2, styling hook, dark mode, theme, branding, design token |
| lwc/events-and-communication.md | lwc, experience-cloud | event, customevent, bubbles, composed, lightning message service |
| lwc/data-access.md | lwc, experience-cloud | wire, lds, getRecord, graphql, apex, refreshApex, cacheable |
| lwc/template-and-directives.md | lwc, experience-cloud | template, directive, lwc:if, for:each, key, slot, expression |
| lwc/navigation-and-platform-apis.md | lwc, experience-cloud | navigation, toast, modal, page reference, js-meta, target, flow screen, quick action, mobile |
| lwc/performance.md | lwc, experience-cloud | performance, slow, lazy load, large data, debounce, memory |
| lwc/ui-error-handling.md | lwc, experience-cloud | error, errorCallback, validation, loading, empty state |
| lwc/lwc-security.md | lwc, experience-cloud, managed-package | lws, locker, xss, innerHTML, static resource, guest user |
| lwc/i18n-and-rtl.md | lwc, experience-cloud | i18n, translation, locale, rtl, currency, custom label |
| lwc/aura-migration-and-typescript.md | lwc, experience-cloud, internal-org | aura, migration, visualforce, typescript, modernise |
| POLICY.md | all | policy, target, threshold, coverage, pull request size, debounce, review period |

## Facts are looked up, not stored

The playbook records **our rules**. Component lists, attributes, events, styling hooks, module names, limits
and API versions change each release, so they are **not** kept here. The `playbook-lookup` skill fetches
them on demand from the Salesforce `sf-skills` library (installed copy first, latest on GitHub second),
and from the org with the `sf` CLI for org-specific facts. Use it whenever a standard mentions a name or
number you need to confirm.

Project type presets: `project-types/managed-package.md`, `internal-org.md`, `integration.md`,
`experience-cloud.md`. Each lists which standards always apply and the questions to answer before design.
