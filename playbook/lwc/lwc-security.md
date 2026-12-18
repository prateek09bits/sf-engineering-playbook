---
title: LWC security
applies-to: [lwc, experience-cloud, managed-package]
triggers: [lws, lightning web security, locker, xss, innerHTML, lwc:dom, sanitise, csp, static resource, guest user, security review]
last-reviewed: 2026-12-18
---

# LWC security

> **Rules, not facts.** Component names, attributes, hooks, limits and API versions mentioned here reflect the review date. Resolve current values with the `playbook-lookup` skill before relying on them.

Server-side access rules are in `security/crud-fls-sharing.md`. Use the `sf-skills` skill that validates LWC security (find it by function) for a catalogue-based review; it has the detailed list of blocked APIs. Confirm whether **Lightning Web Security (LWS)** or the older Locker is enabled for each org and site, and test under the one in use.

## Rules

- **No unsafe DOM writes.** Do not use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` or `eval`-like constructs. Render text through the template. Show rich text with `lightning-formatted-rich-text`, which sanitises.
- `lwc:inner-html` and `lwc:dom="manual"` only for **trusted, sanitised** content, with a reviewer note.
- Do not build URLs, `href` or `src` values from user input without validating the protocol and host. Block `javascript:` and `data:` URLs.
- Third-party libraries come from **static resources**, pinned and reviewed, and are tested under LWS. Do not load scripts from a CDN at runtime unless allowed by trusted-URL and CSP settings.
- Do not read or write `window`, `document` or `localStorage` for sensitive data. Do not store tokens or PII in browser storage.
- Do not use APIs LWS blocks (for example `document.open`, `document.write`, some event handlers); the security skill lists them. Do not work around the sandbox.
- `@api` properties are a public surface: do not expose secrets or whole records when a Id will do.
- **UI gating is not authorisation.** Hiding a button does not protect data. Every Apex method and every action enforces CRUD, FLS and sharing itself.
- **Guest and external users:** assume the component is attackable. Expose the minimum fields and actions, review the guest user profile and sharing, and never include internal data in the component's public properties.
- In `*.js-meta.xml`, expose only the targets needed (see `lwc/navigation-and-platform-apis.md`).
- Managed packages: LWC is part of the AppExchange security review; run the security skill and Code Analyzer before submission (see `security/secrets-and-appexchange-review.md`).
