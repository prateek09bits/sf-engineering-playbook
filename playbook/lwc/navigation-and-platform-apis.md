---
title: Navigation, platform APIs and where components run
applies-to: [lwc, experience-cloud]
triggers: [navigation, navigationmixin, toast, modal, page reference, js-meta, target, app builder, flow screen, quick action, utility bar, form factor, mobile]
last-reviewed: 2026-12-18
---

# Navigation, platform APIs and where components run

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

For current module names, signatures and page-reference types, use the `playbook-lookup` skill; do not rely on the list below.

## Navigation

- Navigate with `NavigationMixin` (`lightning/navigation`): `this[NavigationMixin.Navigate](pageReference)` and `GenerateUrl` for links. Never set `window.location`, build `/lightning/r/...` URLs by hand, or use `<a href>` with hardcoded paths.
- Use the right page reference type: `standard__recordPage`, `standard__objectPage`, `standard__navItemPage`, `standard__webPage`, `standard__app`, and `comm__namedPage` on Experience Cloud.
- Read the current page and URL state with the `CurrentPageReference` wire adapter. Pass default field values with `encodeDefaultFieldValues` (`lightning/pageReferenceUtils`).
- Navigation behaves differently in Experience Cloud, mobile and Lightning Out: test each target.

## Feedback and dialogs

- **Toast:** `ShowToastEvent` (`lightning/platformShowToastEvent`) with the right variant (`success`, `info`, `warning`, `error`) and mode. One concise sentence; no stack traces.
- **Modals:** extend `LightningModal` (`lightning/modal`) and open it with `.open()`, which returns a promise with the close result. Give every modal a label and an accessible close path.
- **Alerts, confirmations, prompts:** use `LightningAlert`, `LightningConfirm`, `LightningPrompt`, not `window.alert`, `confirm` or `prompt`.
- Do not stack multiple toasts for one action.

## Platform modules you will use

`@wire` adapters and functions from `lightning/uiRecordApi`, `lightning/uiObjectInfoApi`, `lightning/uiGraphQLApi`; scoped imports `@salesforce/apex`, `@salesforce/schema`, `@salesforce/label`, `@salesforce/user`, `@salesforce/i18n`, `@salesforce/resourceUrl`, `@salesforce/customPermission`, `@salesforce/messageChannel`. Use `@salesforce/customPermission` to gate UI by capability, not by profile or user name. Gating UI is not security; the server must enforce.

## Where a component can run (`*.js-meta.xml`)

- Set `isExposed` and list **only** the `targets` needed: `lightning__RecordPage`, `lightning__AppPage`, `lightning__HomePage`, `lightning__FlowScreen`, `lightning__RecordAction`, `lightning__Tab`, `lightning__UtilityBar`, `lightningCommunity__Page`, `lightningCommunity__Default`.
- Declare configurable inputs with `targetConfigs` and `property` definitions with labels and descriptions, so admins can use the component in App Builder, Flow and Experience Builder.
- **Flow screens:** expose inputs and outputs, dispatch `FlowAttributeChangeEvent` and use `FlowNavigationNextEvent` where needed; validate with the `validate()` method.
- **Quick actions:** use `lightning__RecordAction` with the correct action type; close with `CloseActionScreenEvent`.
- **Form factors:** restrict with `supportedFormFactors` when a component is desktop or phone only. Test on a phone-sized viewport and the mobile app.
- **Mobile:** use native capability modules (for example barcode scanning, location, camera through the `lightning/mobileCapabilities` modules) behind an availability check and a fallback. See `sf-skills` mobile skills.
- **Experience Cloud:** a component for guests and external users must not assume internal objects or permissions (see `lwc/lwc-security.md`).
