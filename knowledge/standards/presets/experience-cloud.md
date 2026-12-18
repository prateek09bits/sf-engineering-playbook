---
title: Project type - Experience Cloud
applies-to: [experience-cloud]
triggers: [experience cloud, portal, community, site, external users]
last-reviewed: 2026-12-18
---

# Experience Cloud project

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Standards that always apply

`principles/*`, `lwc/*`, `security/crud-fls-sharing.md`, `data/objects-fields-sharing.md`,
`apex/service-selector-layering.md`, `lwc/lwc-jest.md`, `delivery/*`.

## Questions to answer before design

1. Audience: customers, partners, or employees? Authenticated, guest, or both?
2. Template and framework: LWR or Aura? Any requirement that forces one?
3. License types for external users and their limits (sharing sets, sharing rules, high-volume users)?
4. Sharing model for external users: how do they get access to records?
5. Guest user: what, if anything, may be exposed publicly? (Keep minimal; guest access is the highest-risk surface.)
6. Login: SSO, social, MFA, self-registration, branded login?
7. Branding, CMS content and localisation needs?
8. Accessibility level required (WCAG 2.1 AA assumed)?
9. SEO, performance and CDN expectations?
10. Expected concurrent users.

## Design must include

External sharing design, guest user access review, page and component inventory, theme and branding
approach, accessibility test plan.
