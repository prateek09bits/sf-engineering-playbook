# Standards index

Skills select standards from this table by matching `applies-to` and `triggers`. Each standard file
repeats these tags in its frontmatter. When you add a standard, add a row here (this index is maintained by hand).

Other indexes: [`knowledge/clouds/README.md`](../clouds/README.md) lists the clouds that have been built (generated),
and [`knowledge/README.md`](../README.md) maps all of `knowledge/`.

`applies-to` values: `all`, `managed-package`, `internal-org`, `integration`, `experience-cloud`,
by metadata type `apex`, `lwc`, `flow`, `data-model`, and by product area `agentforce`, `omnistudio`,
`field-service`.

Every standard carries `last-reviewed` in its frontmatter. A standard not reviewed within `standard-review-months` (`knowledge/standards/POLICY.md`) is
stale: confirm it against current Salesforce documentation before relying on it. See
`.github/CONTRIBUTING.md` and `knowledge/standards/CHANGELOG.md`.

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
| data/objects-fields-sharing.md | data-model, all | object, field, relationship, record type, sharing, OWD |
| integration/callouts-and-named-credentials.md | integration | REST, SOAP, callout, external system, API, OAuth |
| integration/events-and-cdc.md | integration | platform event, change data capture, streaming, event-driven |
| security/crud-fls-sharing.md | all | security, permission, profile, FLS, sharing, with sharing |
| security/secrets-and-appexchange-review.md | managed-package, integration | secret, credential, AppExchange, security review |
| delivery/packaging-2gp.md | managed-package | package, namespace, 2GP, ISV, AppExchange, version |
| delivery/upgrade-safe-changes.md | managed-package | upgrade, subscriber, global, backward compatible |
| delivery/branching-and-ci-cd.md | all | CI, CD, pipeline, branch, release, deploy |
| delivery/scratch-orgs.md | all | scratch org, sandbox, environment, dev hub |
| apex/apex-testing.md | apex | test, coverage, test data |
| lwc/lwc-jest.md | lwc | jest, unit test, component test |
| principles/documentation.md | all | documentation, readme, runbook, adr, comment, handover |
| apex/logging-framework.md | apex | logging, log, debug, monitoring, audit, error log |
| data/data-migration.md | data-model, internal-org, managed-package | migration, data load, import, historical data, cutover, bulk api |
| data/reporting-and-analytics.md | data-model, internal-org, managed-package | report, dashboard, analytics, KPI, CRM Analytics, Tableau |
| delivery/release-management.md | all | release, hotfix, rollback, versioning, deployment, change management |
| products/agentforce-and-ai.md | agentforce, internal-org, managed-package, experience-cloud | agentforce, agent, ai, prompt, einstein, copilot, topic, action, llm |
| products/omnistudio.md | omnistudio, internal-org, experience-cloud | omnistudio, omniscript, flexcard, integration procedure, datamapper, dataraptor, vlocity, industries |
| products/field-service.md | field-service, internal-org | field service, work order, service appointment, scheduling, technician, territory, mobile, offline |
| lwc/lifecycle-and-rendering.md | lwc, experience-cloud | lifecycle, connectedCallback, renderedCallback, disconnectedCallback, errorCallback, render, rerender, reactivity |
| lwc/shadow-dom-and-styling.md | lwc, experience-cloud | shadow dom, light dom, synthetic shadow, slot, css scope, host, querySelector, lwc:dom, render-mode |
| lwc/slds2-and-theming.md | lwc, experience-cloud | slds, slds 2, styling hook, dark mode, theme, branding, css, colour, color, spacing, design token |
| lwc/events-and-communication.md | lwc, experience-cloud | event, customevent, dispatchevent, bubbles, composed, lightning message service, lms, pubsub, communication, parent child |
| lwc/data-access.md | lwc, experience-cloud | wire, lds, lightning data service, getRecord, graphql, apex, refreshApex, cacheable, imperative, uiRecordApi |
| lwc/template-and-directives.md | lwc, experience-cloud | template, html, directive, lwc:if, for:each, iterator, key, slot, conditional rendering, expression |
| lwc/navigation-and-platform-apis.md | lwc, experience-cloud | navigation, navigationmixin, toast, modal, page reference, js-meta, target, app builder, flow screen, quick action, utility bar, form factor, mobile |
| lwc/performance.md | lwc, experience-cloud | performance, slow, rerender, lazy load, datatable, large data, debounce, memory, bundle size, caching |
| lwc/ui-error-handling.md | lwc, experience-cloud | error, errorCallback, toast, validation, loading, empty state, spinner, message, reduceErrors |
| lwc/lwc-security.md | lwc, experience-cloud, managed-package | lws, lightning web security, locker, xss, innerHTML, lwc:dom, sanitise, csp, static resource, guest user, security review |
| lwc/i18n-and-rtl.md | lwc, experience-cloud | i18n, translation, locale, language, rtl, right-to-left, currency, date format, custom label, multi-language |
| lwc/aura-migration-and-typescript.md | lwc, experience-cloud, internal-org | aura, migration, legacy, visualforce, typescript, lightning component, modernise, vf |
| POLICY.md | all | policy, target, threshold, coverage, pull request size, debounce, review period |

## Facts are looked up, not stored

The playbook records **our rules**. Component lists, attributes, events, styling hooks, module names, limits
and API versions change each release, so they are **not** kept here. The `playbook-lookup` skill fetches
them on demand from the Salesforce `sf-skills` library cloned in the project (`./sf-skills`), then from the web
when the library has nothing, and from the org with the `sf` CLI for org-specific facts. Use it whenever a standard mentions a name or
number you need to confirm.

Project type presets: `presets/managed-package.md`, `internal-org.md`, `integration.md`,
`experience-cloud.md`. Each lists which standards always apply and the questions to answer before design.
