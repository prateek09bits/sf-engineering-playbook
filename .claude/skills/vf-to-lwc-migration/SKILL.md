---
name: vf-to-lwc-migration
description: Partner Portal migration only. Converts a Visualforce page into Enhanced LWR. A DYNAMIC (behind-login, Apex-backed) page becomes a feature LWC plus an Apex @AuraEnabled service, assembled on the LWR route/view with separate banner and breadcrumb components, then checked for logic parity and visual parity. Also turns a card/banner-driven page into Salesforce CMS content records. Use when given a VF .page name (for example PRM_NfrSearch) to migrate, or asked to create CMS content for a page. For a static, content-only VF page read references/vf-to-lwr-cms-page.md. Needs the project's own docs/ folder and force-app/PRMPortal source in the working repo.
---

# VF to LWC migration (single skill)

Project-specific. This file combines two skills, kept word for word:

- **Part 1:** the VF dynamic page to LWR page and LWC/Apex pipeline (starts at the heading
  "VF Dynamic Page -> LWR Page + LWC/Apex Pipeline").
- **Part 2:** the CMS Content Creator (starts at the heading "CMS Content Creator").

Use Part 1 to migrate a page. Use Part 2 to generate CMS content for a card/banner page.

## Bundled references

The only edit to the two original bodies is that their sibling-skill paths now point inside this folder:

| Path used in the text below | What it is |
|---|---|
| `references/vf-to-lwr-cms-page.md` | Static-page skill. Holds the banner and breadcrumb component contract that Part 1 reuses (its section 3 and Phase 5). |
| `references/lwc-generate/` | LWC authoring guide: `SKILL.md`, `references/`, `assets/`, `scripts/`. |
| `references/apex-generate/` | Apex authoring guide: `SKILL.md`, `references/`, `assets/`. |

`docs/...` paths, `force-app/...` and `PRMPortal/...` are **not** bundled. They belong to the migration
project's own repository and resolve there. Run this skill from a checkout of that repo.
The three reference guides are snapshots of upstream `sf-skills` content; for current upstream detail use the
`playbook-lookup` skill.

---

<!-- ===================== PART 1: VF dynamic page -> LWR page + LWC/Apex ===================== -->

# VF Dynamic Page -> LWR Page + LWC/Apex Pipeline (with page-composition + embedded quality guardrails)

## 0. Prime directive — read this before anything else

**This file is a router for project facts, but a fixed rulebook for platform mechanics.**
Two different kinds of knowledge feed this pipeline, and they must not be confused:

1. **Project facts** (domain business rules, AD decisions, P-patterns, feature-flag
   catalog, naming conventions, reuse catalog, security model) — these live in `docs/`
   and change as the project evolves. Never hardcode them here. At each phase, open the
   referenced file/section fresh and read what's actually there right now. If a fact
   isn't findable in `docs/`, stop and surface it as an open question (check
   `docs/open-questions-for-client.md` first) rather than inventing an answer.
2. **Salesforce platform mechanics + code-quality guardrails** (LWC API syntax,
   bulkification, SOQL governor limits, sharing keywords, ApexDoc, Jest/analyzer gates)
   — these are stable Salesforce/Lightning facts, not this project's decisions. §5 below
   inlines the condensed, high-signal versions of these rules (sourced from
   `experience-lwc-generate` and `platform-apex-generate`) so Phase 5 doesn't depend on
   remembering them. The full depth lives in those two skills' `references/` — read them
   when a case is non-obvious.

If you find this file claiming a specific AD count, domain list, P-pattern count, or
feature-flag catalog anywhere below, that's a bug — only file paths, phase order, and
stable platform rules belong here.

### 0.1 What's new vs skill2.0

- Phase 5 (Implement) is split into 5A (LWC) and 5B (Apex), each carrying an inlined
  best-practice checklist instead of five bullet points.
- New **Phase 6 — Validate**: actually run the code analyzer, Apex tests, and Jest —
  not just a self-written checklist. Mirrors `platform-apex-generate`'s Phase 2.
- Naming conventions now have a two-tier lookup: project convention first
  (`docs/lwc-architecture.md §10`, `component-inventory.md §3`), generic fallback second
  (§5.2 below) for class types the project docs don't already dictate (DTO, Queueable,
  Exception, etc.).
- Output report format merges the project handoff with the Apex/LWC skills' Analyzer/
  Testing report lines, so "done" always means "built and verified," not just "built."
- Naming is now **locked**, not just "confirm it in docs": `prmportal` prefix for LWC
  bundles, `PRMPortal_` prefix for new/extended Apex (§5.2, and mirrored into
  `docs/lwc-architecture.md §10`).
- Phase 3's visual-fidelity capture (screenshot + computed-style inspection) is now
  **mandatory**, not conditional on the user supplying a URL — and Phase 5A explicitly
  bans Bootstrap CSS/utility classes, not just Bootstrap JS, in favor of component-scoped
  CSS that reproduces the VF page's exact visual output.

### 0.2 What's new vs skill4.0 — all pulled from real, fixed regressions on this

project (`PRM_DealRegistrationNew`/`Search` and `PRM_PartnerHome` login), not
theoretical:

- **Page chrome is no longer part of the feature LWC.** skill4.0 built one
  monolithic component with `<c-prmportal-banner>`/`<c-prmportal-breadcrumb>`
  hardcoded inside its own template. That's wrong for the same reason
  `vf-to-lwr-cms-page` never hardcodes chrome inside a content card: an author
  can't change the banner's background image/color or a breadcrumb label
  without a code deploy. **New Phase 4.1** makes the feature LWC render _only_
  its actual functional UI; **new Phase 5C** places `c:prmportalBanner` and
  `c:prmportalBreadcrumb` as separate sibling components directly on the LWR
  view, above the feature component, exactly like a static CMS page's banner —
  see `vf-to-lwr-cms-page` §3/§5 for the component contract, reused verbatim
  here.
- **`banner_type="bannerStandard <Theme>"` is a dead attribute on the current
  `prmportalBanner` — found on 7 different pages, all wrong the same way**
  (ContactUs, UserDetails, Rewards, CampaignHub, PartnerDocumentation,
  both Deal Registration pages, GetAQuote). The component takes `bannerColor`
  (solid fill) + optional `contentKey` (CMS image), not a theme-name string.
  Never carry a VF `banner_type` value forward as-is — resolve its real
  color/image from `PRM_Stylesheet_Banner.css` per `vf-to-lwr-cms-page` §3's
  callout, same rule, same file, now applied to dynamic pages too.
- **A page's _placed_ component instance carries its own explicit attribute
  overrides in the view's `content.json`, independent of the component's `.js`
  default or `.js-meta.xml` default.** Fixing a stale hardcoded URL (e.g. a
  retired VF page path) in the component's source does **not** fix an
  already-placed page — the placed instance's `attributes` block in
  `sfdc_cms__view/<View>/content.json` has its own copy of that value, frozen
  at whatever it was when the component was first dragged onto the page. New
  Phase 5C step explicitly re-checks and fixes both places, every time.
- **Every hardcoded internal URL must be verified against the real route
  list, never assumed from the VF page name.** `grep -o '"urlName" *: *"[^"]*"'`
  across `force-app/main/default/digitalExperiences/site/THROWAWAY1/
sfdc_cms__route/*/content.json` for the actual live slug before wiring any
  `href`/`@api ...Url` default or content.json attribute — a plausible-looking
  guess (`/new-deal-registration` missing its site prefix, `/PRM_GetAQuote`
  instead of `/throwaway/get-a-quote`) silently 404s or cross-site-redirects
  instead of erroring loudly. See new §5.3.
- **Apex sharing/security is a hard-stop check now, not a style note** — a real
  regression on this project changed a working `with sharing` delegate into
  `without sharing` + `Database.query(..., AccessLevel.SYSTEM_MODE)`, which
  silently exposed every partner's records to every other partner because the
  query had no WHERE clause and relied entirely on org sharing rules for its
  security boundary. New 5B rule: **never reach for `without sharing` or an
  explicit `AccessLevel`/`WITH SECURITY_ENFORCED` override to make an
  FLS/sharing error "go away"** — find why the existing `with sharing`
  delegate was the correct security boundary and preserve it.
- **`Site.login`/`PageReference`/`ApexPages.*` have no LWC equivalent, and
  `ApexPages.PageReference` is not a real type** (a plausible-looking but
  non-compiling guess, seen verbatim in this project). New 5B rule with the
  correct pattern.
- **Guest-user Apex class access is not automatic** for any new class exposed
  on a login/guest-reachable page — every `@AuraEnabled` class a guest calls
  needs `classAccesses` granted on that Network's guest profile, or every call
  fails with a generic 400 "The Apex request is invalid" that looks like a
  code bug but isn't. New Phase 6 check.
- **New/extended Apex must never call `PRM_Security` directly for an entitlement or
  security flag, even when the VF controller being ported does** — always through
  `PRMPortal_PortalContextService`, extending it (`FEATURE_CATALOG`,
  `resolveRelationshipTypes()`, or a plain `PortalContext` field, per 5B rule 4) when
  the VF page needs a flag that isn't on the DTO yet. Found and fixed on
  `PRMPortal_DealRegistrationNewController`, which called
  `PRM_Security.IsDistributor`/`IsReseller`/`IsPY24Active`/`getCanAccessDealRegistration()`/
  `getCanRegisterAsProxy()`/`DeclaredDistributor` directly instead of through the façade
  that already existed for exactly this. New Phase 6 check (5B rule 4).
- **A page's LWC must match the _domain's_ established visual convention, not just its
  own VF source, whenever a sibling page in the same domain has already been migrated.**
  Found on PRM_DealRegistrationDetail: the first draft of prmportalDealRegistrationDetail
  used SLDS grid utility classes (slds-grid/slds-col) for its label/value rows -
  individually reasonable per 5A's SLDS-first order, but visually inconsistent with the
  already-shipped, already-approved prmportalDealRegistrationNew/Search siblings, which
  both use a self-contained custom-CSS port of the VF page's Bootstrap "form-horizontal"
  grid (their own row/col-xs-12/col-sm-* classes, a specific font/button/heading/label
  palette - see their .css files directly, don't guess the values). Rewritten to reuse
  that exact convention instead. New Phase 3.5 step 6 below; 5A's SLDS-first order is
  now explicitly subordinate to an established domain sibling convention, not the first
  thing to reach for.
- **A standalone SOQL query selecting only a single restricted-license relationship
  field can throw "Didn't understand relationship 'X' in field path" even when the
  identical field path resolves fine as part of a larger query for the same user in
  the same transaction.** Found live in-org (not in a sandbox test) on
  PRMPortal_DealRegDetailController.isCurrentUserRoleManager(): a narrow
  `SELECT UserRole.PortalRole FROM User WHERE Id = :UserInfo.getUserId()` threw this
  exact error for a real PowerPartner-licensed portal user, while PRM_Security's own
  static-init query - which selects UserRole.PortalRole alongside ~25 other fields for
  the exact same user in the exact same request - resolved it without error. The query
  _shape_ mattered, not the field path or the license type alone, and this reproduced
  100% of the time, not intermittently. Fix: don't re-query at all - PRM_Security.u
  (public static, populated once per transaction by that same static initializer for
  every PowerPartner user) already carries the value on the exact query shape proven to
  work; read PRM_Security.u.UserRole.PortalRole directly instead of writing a second,
  narrower query for the same fact. New 5B hard-stop rule 5 (and matching Phase 6
  check) below. Diagnosed by setting a TraceFlag on the real affected user and reading
  the actual ApexLog for the failing request - when a live-org error can't be
  reproduced from Apex tests alone (it wasn't, initially), that's the fastest
  confirmation path; don't stop at "tests pass" if the user reports a live failure.
- **A live screenshot outranks predicted CSS cascade math, even with the real static
  resources retrieved (not guessed).** On `prmportalDealRegistrationNew`, the section
  headings' actual winning rule turned out to be `.CV-forms h3` in
  `PRM_Stylesheet_Global.css` (a page-wrapper-level master override stylesheet loaded
  via the shared template), not the seemingly-more-relevant `.modern-style h3` rule in
  `modern-style.css` that the page's own `<apex:form class="...modern-style...">`
  wrapper made look like the obvious winner. Cascade math (specificity, source order)
  predicted the wrong rule; only the user's screenshot (uppercase/pink vs. the actual
  dark-slate/capitalize render) exposed it, and the same mistake almost repeated on the
  sibling `PRM_DealRegistrationDetail` page before the fix from the first page was
  checked against a screenshot of the second. **When a live render and a predicted
  cascade winner disagree, trust the render and keep searching** — grep every retrieved
  global stylesheet (starter.css, the master override sheet, the page-specific sheet,
  not just the one that "should" apply given the page's own wrapper classes) for a rule
  targeting the _actual_ DOM ancestor classes, and confirm which one wins empirically
  rather than defending the prediction. New Phase 3 rule (§3.5's screenshot step) below.
- **An HTML template comment containing `--` anywhere in its body can make a parser end
  the comment early and leak the rest of it as literal visible page text.** Found on
  `prmportalDealRegistrationNew`: a multi-line explanatory comment written using this
  project's own ' -- ' em-dash convention (fine in Apex/JS `//` comments, invalid inside
  an HTML `<!-- -->` block) caused a stray `</div>` to render as visible text near the
  Submit button. Rewritten with no internal `--` at all. New 5A hard-stop rule below —
  applies to every `.html` template comment this pipeline writes, since the org's own
  writing-style convention (commas/colons instead of em dashes, except this one place)
  is exactly what makes this mistake easy to repeat.
- **A shared generic element-selector CSS rule can silently out-rank a more specific
  class rule meant for one particular element, because an attribute/type selector beats
  a plain class selector in specificity regardless of source order.** Found on the same
  page: a generic `input[type="text"], input[type="email"], ..., input[type="number"],
select, textarea { ... }` rule (meant as a shared base style) silently won over
  `.cv-amount-pill`'s intended rounded/narrow pill styling for the one `type="number"`
  input on the page, because `input[type="number"]` (an attribute selector) outranks
  `.cv-amount-pill` (a class selector) no matter which rule appears later in the
  stylesheet. Fixed by excluding `input[type="number"]` from the generic rule (the only
  number inputs on the page needed the different treatment anyway) rather than trying
  to raise `.cv-amount-pill`'s own specificity to fight it. New 5A alignment-bullet item.
- **A missing closing `</div>` in a hand-rolled floated grid can make a later section
  silently shift sideways, but only once some unrelated conditional field changes how
  much floated width is left on the line.** Found on the same page: the `<div
class="col-xs-12">` wrapping the whole "Deal Specifics" floated-field block had no
  closing tag, so "Please Select Products" rendered as that div's last child instead of
  a sibling after it, and never got cleared by that div's own clearfix. It looked fine
  most of the time and only visibly moved when checking one specific checkbox added one
  more floated field, changing the leftover space on that line. New Phase 6 check: when
  a report is "section X moves/breaks depending on toggle Y" with no console error,
  verify div-tag _nesting_, not just that open/close counts match (they can match while
  the nesting is still wrong).
- **Typeahead/suggestion-list dropdowns need a standard click-outside-to-close pattern
  as a default, not an afterthought.** Found on the same page: three separate lookups
  (Reseller Account, Partner AE Contact, Partner SE Contact) all only closed their
  suggestion list on selecting a result, never on a click elsewhere — the same gap,
  independently, in three places, because no established pattern existed to reuse. New
  5A required pattern below.
- **When a shared visual-convention bug gets fixed on one component, sibling components
  that explicitly claim to mirror it don't update themselves.** Found on
  `prmportalDealRegistrationDetail`: its own CSS header comment said it copied
  `prmportalDealRegistrationNew`'s heading styling for consistency — but it had copied
  the pre-fix guessed values, because nothing re-swept it after the New page's own
  heading rule was corrected against the real static resources. New Phase 3.5 step 7:
  after fixing a shared convention on one component, grep sibling `prmportal*` CSS files
  for the same rule/comment pattern and refresh them in the same pass.


## 1. Input contract

- **Required:** a VF page API name, e.g. `PRM_NfrSearch` →
  `force-app/main/default/pages/<Name>.page`
- **Optional:** a live screenshot or portal URL (use Chrome DevTools if provided —
  Elements/Network/Console tabs — to confirm exact CSS, XHR shapes, and computed styles)

If only a rough description is given ("the funds search page"), resolve it to an exact
page name via `docs/_data/dynamic-page-map.md` or `docs/current-state-analysis.md §3`
before doing anything else.


## 2. Doc reference map — read the row, not the whole folder, per phase

| Need                                                                                                                                                 | File : Section (verify the section still exists/is numbered the same)                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project ground rules, SOW non-negotiables                                                                                                            | `docs/START-HERE.md` (full — once per session)                                                                                                                                                                                                                  |
| Resolve page name → domain                                                                                                                           | `docs/current-state-analysis.md §3` ("Functional domains") or `docs/_data/dynamic-page-map.md`                                                                                                                                                                  |
| Domain business rules (the real source of truth)                                                                                                     | `docs/_data/domain-D<N>-*.md` matching the resolved domain, or `domain-X-crosscutting.md` for shared chrome/security pages                                                                                                                                      |
| Architecture decisions (AD-#) currently locked                                                                                                       | `docs/solution-architecture.md §4`                                                                                                                                                                                                                              |
| Cross-cutting migration patterns (P-#)                                                                                                               | `docs/current-state-analysis.md §4`                                                                                                                                                                                                                             |
| Reusable LWC library seeded from patterns                                                                                                            | `docs/current-state-analysis.md §4.1`                                                                                                                                                                                                                           |
| LWC conventions: tiers, service shape, naming, forms/wizards/files/dates, sprint checklist                                                           | `docs/lwc-architecture.md` (full)                                                                                                                                                                                                                               |
| What already exists / must be reused, not rebuilt                                                                                                    | `docs/component-inventory.md §2.1` (as-built, ground truth) first — §2 is the pre-build plan, only authoritative for what §2.1 doesn't yet cover; cross-check both against the live `PRMPortal/main/default/lwc/` directory listing, the actual source of truth |
| Access control: `PortalContextService`, 4-layer enforcement, feature-flag catalog, nav model                                                         | `docs/security-model.md`                                                                                                                                                                                                                                        |
| LWR platform limits (publishing/caching/builder/branding/CMS)                                                                                        | the one relevant file in `docs/kb/` — don't guess platform behavior                                                                                                                                                                                             |
| Anything client-owned / still open                                                                                                                   | `docs/open-questions-for-client.md`                                                                                                                                                                                                                             |
| Living decisions/findings not yet folded into the docs above                                                                                         | `docs/partner-portal-migration-plan.md`                                                                                                                                                                                                                         |
| LWC authoring best practice deep-dive (SLDS2, a11y, perf, Jest, LMS)                                                                                 | `references/lwc-generate/references/*`                                                                                                                                                                                                              |
| Apex authoring best practice deep-dive (async matrix, security, per-type templates)                                                                  | `references/apex-generate/references/*` and `assets/*`                                                                                                                                                                                                |
| **Banner/breadcrumb/chrome component contract** (props, CMS `contentKey` rules, `banner_type`→color resolution, LWR route+view `content.json` shape) | `references/vf-to-lwr-cms-page.md §3` and `§5 Phase 5` — reused verbatim for dynamic pages, not re-derived                                                                                                                                                        |
| Real, currently-live LWR route slugs (never assume a VF page name still applies)                                                                     | `force-app/main/default/digitalExperiences/site/THROWAWAY1/sfdc_cms__route/*/content.json` — grep `urlName`                                                                                                                                                     |


## 3. Pipeline

### Phase 0 — Orient (once per session)

Read `docs/START-HERE.md` in full. Reconfirm the non-negotiables: LWC only (no Aura),
Apex/Flows/triggers/Approval Processes preserved unmodified (additive `@AuraEnabled`
wrappers only), code is the source of truth for business rules, reachability rule
(don't rebuild dead/`_DEL`/`_unused`/`_Removed` pages — `docs/solution-architecture.md`'s
reachability decision).

### Phase 1 — Classify

1. Open `force-app/main/default/pages/<PageName>.page`. If it doesn't exist, stop and
   say so — don't guess a similarly-named page.
2. Look the page up in `docs/current-state-analysis.md §3` (or `_data/dynamic-page-map.md`)
   to get its **current** domain (D1..D9 or X) and primary controller(s). Don't infer the
   domain purely from the page-name prefix — verify it's actually listed there.
3. Read that domain's `docs/_data/domain-D<N>-*.md` deep-dive in full. This — not the raw
   VF markup alone — is the authoritative source for exact business rules, field values
   that drive automation, and known risks for this page.
4. If the page is chrome/security/content (header, footer, breadcrumb, banner, content
   link/box/area, `PRM_Security`-only pages), use `domain-X-crosscutting.md` instead.

### Phase 2 — Load current guardrails (re-read every run, don't rely on memory of a past run)

1. `docs/solution-architecture.md §4` — pull every currently-locked AD decision. Apply
   all of them, not a remembered subset.
2. `docs/current-state-analysis.md §4` — pull every currently-listed cross-cutting
   pattern (P-#) and its "target approach" column.
3. `docs/lwc-architecture.md` — component tier this page's UI belongs to (foundation /
   shared / feature), the service-façade shape (§4), state/communication rules (§5),
   forms/wizards/files/dates rules (§6), the **current** naming convention (§10 — don't
   assume a prefix; confirm it there).
4. `docs/security-model.md` — the 4-layer enforcement model, the feature-flag(s) this
   page's access gate maps to, whether this page touches admin/privileged operations
   (§6 — those must stay behind the single `without sharing` provisioning service).
   Every one of these flags is read through `PRMPortal_PortalContextService` in the
   new Apex, never `PRM_Security` directly (5B rule 4).
5. `docs/component-inventory.md` — check Tier 1/2/3 catalogs and the reuse scorecard
   (§4) for anything this page can reuse outright (e.g. the quote-request pair) instead
   of rebuilding, and which Apex service (existing vs net-new) this page's logic belongs
   under (§3).

### Phase 3 — Analyze the VF page

From the `.page` source, extract and record:

- **Identity:** `apex:page` controller/extensions/action; confirmed domain from Phase 1.
- **Layout:** outer wrapper classes, banner type, breadcrumb attrs (`show_link_N` /
  `link_N_label` / `link_N_link`), grid structure (container/row/col-*).
- **Behavior:** every `rendered="{!x}"` condition, every `reRender=` target and its
  trigger, `commandButton`/`commandLink` actions, all form fields
  (`inputField`/`inputText`/`selectList`/`selectCheckboxes`/`inputFile`), any
  `dataTable`/DataTables `@RemoteAction` grid, navigation (`PageReference` returns, URL
  params).
- **Data layer:** controller/extension class, `@RemoteAction` methods (→ candidates for
  `@AuraEnabled(cacheable=true)`), save/action methods (→ `@AuraEnabled` non-cacheable),
  SObject fields read/written — cross-check against the field values Phase 1's domain
  doc says drive Flows/triggers (never drop those).
- **Access control:** which `PRM_Security` gate(s)/`validateX` guard this page **in the
  VF source** — read only to identify the feature-flag key(s)/relationship-type(s)
  named in `docs/security-model.md §4` / `PRMPortal_PortalContextService.FEATURE_CATALOG`.
  The new Apex never calls `PRM_Security` directly for these — see Phase 4 and 5B
  rule 4.
- **Static resources:** CDN includes (all must be dropped per the P5 pattern loaded in
  Phase 2), any `PRM_Resources_New2` asset references.

**Visual fidelity capture — mandatory, not conditional on the user supplying a link.**
Pixel-accurate UI parity is a hard requirement for this project, so always attempt this
before writing HTML/CSS, using the Browser tools available in this environment:

1. Navigate to the live VF page (sandbox/org URL — ask the user for it if not already
   known; it may be login-gated, so a supplied authenticated URL or an already-open
   session is expected).
2. Screenshot the full page, then `zoom`/inspect each distinct section (banner, form,
   grid/table, buttons) individually.
3. Read the page (`read_page`) and pull computed styles per element — exact colors,
   spacing/padding/margins, font family/size/weight, border-radius, breakpoints — via
   the Elements-equivalent inspection, not guessed from the VF markup's class names
   alone (Bootstrap class names like `container`/`row`/`col-*` tell you the _layout
   intent_, not the exact computed pixel values).
4. Check Network/Console only if a dynamic behavior (XHR shape, JS error) needs
   confirming.
5. If the page truly can't be reached (no credentials, not network-accessible), fall
   back to the VF source + any linked static-resource CSS in the repo, and flag the gap
   explicitly in the Phase 8 report rather than guessing at the visual output.
6. **A screenshot always outranks a predicted CSS cascade winner — even once the real
   static resources are retrieved, not guessed.** A page can load 4-5 layered
   stylesheets (base framework, a site-wide `starter.css`, a master override sheet like
   `PRM_Stylesheet_Global.css`, a page-family sheet like `modern-style.css`, and a
   page-specific sheet) whose actual load order and specificity interactions are not
   always resolvable by reading each file in isolation — the rule that visibly wins can
   be the one from the _least_ obviously-relevant sheet (§0.2's `.CV-forms h3` vs.
   `.modern-style h3` incident: cascade math pointed at the page's own more-specific-
   looking wrapper class; the actual winner was a page-wrapper-level rule in a
   completely different "master override" stylesheet). Never present a CSS value as
   confirmed from "the cascade should resolve to X" alone — if a screenshot is
   available, cross-check every claimed value against it before writing the rule, and
   if they conflict, `grep` every retrieved global stylesheet (not just the one that
   seems most relevant given the page's own wrapper classes) for a competing rule
   targeting the DOM ancestor classes actually present, and trust the screenshot while
   you keep looking rather than defending the prediction.

### Phase 3.5 — Reuse-first component inventory (new — do this before planning anything new)

**The goal of this pipeline is a faithful, working replica of the VF page's functionality
assembled from existing reusable components wherever one already fits — a new feature
component is for the leftover gap, not the default.** Skipping straight to "design a new
component for this page" is how the same grid/tile/card pattern gets rebuilt three times
with three slightly different bugs.

1. Treat `docs/component-inventory.md §2.1` as a starting index, not a guarantee — it
   drifts the moment a new component ships without a doc update. Confirm it against the
   live directory: `ls PRMPortal/main/default/lwc/`. Every folder listed there is a real,
   deployed component today, regardless of whether §2.1 mentions it yet.
2. For every candidate component this page might reuse, open its `.js-meta.xml`
   (`description`, `masterLabel`, exposed `@api`/`targetConfig` properties) before
   assuming its shape from the folder name alone — a plausible-sounding prop name that
   isn't actually there fails silently or gets ignored by Experience Builder.
3. Map Phase 3's extracted UI needs against the catalog before writing anything new,
   e.g.:
   - grid/list with search, sort, pagination, export → `prmportalDataTable`
     (`prmportalDatatableExtended` instead only if a column needs a relative/mailto link)
   - segmented content sections → `prmportalTabContainer`
   - CMS-backed tile/card grid → `prmportalTileContainer` / `prmportalContentCard`
   - filter-driven resource cards (badge + title + CTA) → `prmportalFilterableResourceGrid`
   - sidebar link list ("Useful Links" etc.) → `prmportalQuickLinks`
   - resource-page heading block → `prmportalResourceTitle`
   - hero banner / breadcrumb trail → `prmportalBanner` / `prmportalBreadcrumb` (Phase 4.1)
4. Where a real component already covers a need, plan to **place it** with its actual,
   verified properties — don't re-derive an equivalent grid/tile/card/panel inside the
   new feature component just because it's convenient to have everything in one bundle.
   Whatever's left after this pass — the genuinely page-specific behavior with no
   existing match — is the actual scope of Phase 4's new feature component. Keep that
   scope as small as the real gap, not as large as "the whole page."
5. If this run legitimately builds a new reusable primitive (not a one-off), say so
   explicitly in the Phase 8 report and flag that `docs/component-inventory.md §2.1`
   needs a follow-up refresh — don't let the drift this phase just corrected reopen
   immediately.
6. **Reuse-first also applies to visual/CSS conventions, not just whole components.**
   Before writing a single line of new CSS, check whether any sibling `prmportal*`
   component in this page's _same domain_ (Phase 1's D#) has already been migrated.
   If one has, open its `.css` file directly and reuse its established convention
   verbatim — grid classes (e.g. a domain that already ported the VF page's Bootstrap
   `row`/`col-*` grid as self-contained custom CSS), button/heading/label styling, font
   family, color palette — rather than defaulting straight to SLDS utility classes or
   inventing a new one-off convention for this page alone. A domain's sibling pages
   should be visually consistent _with each other_, not just each independently
   "equivalent" to its own VF source — see 5A's amended SLDS-priority order, and the
   `PRM_DealRegistrationDetail` incident in §0.2 (a first draft used SLDS grid classes
   that were individually fine but visually inconsistent with the already-shipped
   `prmportalDealRegistrationNew`/`Search` siblings' custom-CSS convention). Only fall
   back to 5A's SLDS-first order when this domain has no migrated sibling yet to check
   against.
7. **When you fix a shared visual-convention bug on the component you're working on,
   sweep every sibling that copied it, in the same pass — don't wait for the same bug
   to resurface as a separate report.** Found in §0.2: `prmportalDealRegistrationDetail`'s
   own CSS header comment said it mirrored `prmportalDealRegistrationNew`'s heading
   style "for consistency," but it had copied the pre-fix guessed values, because
   nothing re-checked it after the New page's rule was corrected. After fixing a shared
   rule (heading/label/button/grid styling, a guessed color/size later confirmed wrong,
   etc.), `grep` sibling `prmportal*` component CSS files in the same domain for the
   same class name, the same wrong value, or a comment claiming to mirror the component
   you just fixed — and refresh any that still hold the stale version, in this same run.

### Phase 3.6 — Build the logic-parity inventory (new — this is what Phase 6's logic-parity check verifies against)

Per `CLAUDE.md`'s core contract, code is the source of truth for this project's business
rules — no written spec exists to fall back on. That makes it possible to port "most" of
a VF controller's logic while silently dropping or reordering one branch, one
validation, or one default value, and have nothing else in this pipeline catch it:
Phase 6's analyzer/Apex-tests/Jest checks confirm the new code is well-formed and
internally consistent, not that it makes the *same decisions* the VF page/controller
made, and the visual-parity check (Phase 6 step 9) only covers what's rendered, not
what's computed, validated, or saved. This phase turns Phase 3's extraction into an
explicit, numbered inventory instead of a paraphrased summary, so Phase 6 has something
concrete — not a vague impression of "the logic seems ported" — to check the finished
LWC/Apex against.

From the VF page markup and every controller/extension class Phase 3 identified,
enumerate:

1. **Every conditional branch** — every `rendered="{!x}"`, `reRender=` target and its
   trigger condition, and every `if`/`else`/ternary in the controller/extension that
   changes what the user sees or what gets saved. Record the literal condition (field,
   operator, comparison value), not a paraphrase — `>=` vs `>`, inclusive vs exclusive
   date/quarter boundaries, and null-vs-blank checks are exactly the kind of detail a
   summary loses and a re-implementation gets subtly wrong.
2. **Every validation and its evaluation order.** Where a controller checks multiple
   conditions before allowing a save/submit, record the order they're checked in, not
   just the set of checks — when two validations could both fail, the order determines
   which error message the user actually sees, and a re-implementation that checks the
   same conditions in a different order can silently change that outcome.
3. **Every field default and computed value** — anything the controller sets that the
   user didn't type (e.g. a `SUBMIT`/`SAVE` label or an `ApprovalStatus__c` value driven
   off an `IsFundsReimbursementReady__c`-style flag, a value pre-filled from a parent
   record). Record the exact source field and the exact literal value/string written —
   especially anything Phase 1's domain doc flags as a value a Flow/Trigger keys off;
   those must never change even if the literal string looks inconsistent or arbitrary.
4. **Every `PRM_Security`/entitlement-driven branch** — which flag gates which UI
   element or save path, cross-referenced against Phase 4's `PortalContext`
   translation, so Phase 6 can confirm the new code branches on the equivalent
   `hasFeature`/`hasRelationshipType` call in the exact same places, not just that the
   flag was translated *somewhere*.
5. **Every user-facing error/validation message string**, paired with the exact
   condition that triggers it. A rewritten message is a UX regression even when the
   underlying check is correct; a swapped condition-to-message mapping is a functional
   regression that reads as "the page still shows an error" and is easy to miss without
   this explicit pairing recorded up front.
6. **Any VF behavior Phase 1's domain doc explicitly says is dead, superseded, or
   deliberately not carried forward** — record it here too, as an explicit
   "intentionally not ported, per `<doc>`" line, so Phase 6 doesn't flag its absence in
   the new component as a defect.

Keep this as a literal enumerated list with VF source line references or method/getter
names, not prose — Phase 6 checks the built output against each numbered item
individually, and a summarized version is exactly the kind of lossy paraphrase this
phase exists to avoid.

### Phase 4 — Plan the component

- **Component folder name and prefix — LOCKED:** LWC bundles use the **`prmportal`**
  prefix (e.g. `prmportalDealRegistrationSearch`); new/extended Apex classes use the
  **`PRMPortal_`** prefix (e.g. `PRMPortal_DealRegistrationSearchController`), suffix per
  the existing `*Service`/`*Controller` convention — confirmed in `docs/lwc-architecture.md
§10`. Untouched engine classes (`*Helper`/`*Admin`/`*Resolver`) keep their current
  names; never rename them. For artifact types the project docs don't already name (a
  net-new DTO/Queueable/Exception), fall back to the generic table in §5.2 below,
  applying the `PRMPortal_` prefix ahead of the generic suffix pattern.
- **Apex service:** extend the existing domain service if `docs/component-inventory.md §3`
  already lists one for this domain; otherwise name a new one consistently with that
  section's convention (`<Domain>Service`).
- **The new service is a thin call-through, not a reimplementation.** Identify which
  existing engine class(es) this VF page's controller/extension actually delegates to
  for its real logic (helper/domain/resolver classes — e.g. `PRM_DealRegFindReseller`,
  `DealRegistrationHelper`, `PRM_ProfileHelperAdmin`) in Phase 3's controller analysis,
  then have the new `@AuraEnabled` method **call that same existing class/method**
  rather than re-deriving the same result with new Apex. If the VF controller's method
  body itself _is_ the logic (no separate helper class to delegate to), port that
  method's logic verbatim into the new service - don't "improve" or re-architect it
  along the way. The new service's own code should be limited to: DTO mapping in/out,
  the entitlement/impersonation re-check (L2), and the call to the existing method -
  never a parallel rule engine that happens to produce the same values as the original.
  **Exception — entitlement/security reads never call `PRM_Security` directly, even
  when the VF controller itself does.** Anywhere the VF controller reads a
  `PRM_Security` getter or static flag (`getCanAccessX()`, `IsDistributor`,
  `IsReseller`, `IsPY24Active`, `DeclaredDistributor`, etc.) to gate access or branch
  behavior, the new Apex calls `PRMPortal_PortalContextService.getContext()` and reads
  the equivalent value off the returned `PRMPortal_PortalContext` instead of the engine
  directly — see 5B rule 4 for the exact pattern and what to do when the value isn't on
  the DTO yet. Raw `PRM_Security.u`/Contact/Account field reads for actual record data
  (not a flag — name, email, billing address, etc.) are unaffected by this exception
  and still go direct.
- **Shared components to reuse:** this is Phase 3.5's output, not a fresh check — carry
  its component-to-need mapping forward here. Never reimplement chrome/shared UI inline
  just because it landed in the same bundle as the new feature work.
- **Data access pattern for each piece of UI state** (PICKLES mindset — see §5.1): LDS
  for single-record CRUD, cacheable Apex for lists/aggregates, imperative Apex for
  transactional saves, LMS for cross-tree communication. Don't default everything to
  Apex when LDS already covers it.

#### Phase 4.1 — Banner, breadcrumb, and every other reusable component are page-level, not component-level (locked)

**The feature LWC never renders its own `<c-prmportal-banner>`, `<c-prmportal-breadcrumb>`,
or any other component Phase 3.5 already found a match for.** skill4.0's biggest mistake,
found and fixed on the Deal Registration pages, was hardcoding banner and breadcrumb
inside the feature component's own template — an author couldn't reconfigure the
banner's background image/color or fix a breadcrumb label without a code deploy. The
same problem applies to any reusable component, not just those two: a feature LWC that
reimplements its own tab strip, tile grid, resource-card filter, or quick-links panel
inline has the identical defect — it's just as unconfigurable, and it's a second,
slightly-different copy of logic that already exists and is already tested in
`prmportalTabContainer`/`prmportalTileContainer`/`prmportalFilterableResourceGrid`/
`prmportalQuickLinks` (etc.). `vf-to-lwr-cms-page` already established this discipline
for static pages by placing every content block as its own top-level Experience-
Builder-placed component; dynamic pages get the identical treatment, for every
component Phase 3.5 matched, not only chrome:

- The **feature LWC's template contains only the logic Phase 3.5 found no existing
  match for** — the genuinely new form fields, the domain-specific save/search
  behavior, the wizard steps unique to this page. No banner, no breadcrumb, no tab/tile/
  card/quick-links markup that a reusable component already covers, and no `@api`
  properties whose _only_ consumer was a hardcoded copy of one of those inside the
  component (if you find one, that's dead code left over from the old pattern — remove
  it along with the markup, don't just leave it unused).
- **Every matched reusable component is placed as its own sibling component** in the
  page's component tree, on the page's `sfdc_cms__view` `content.json` — see Phase 5C
  below for the exact mechanics (identical to `vf-to-lwr-cms-page` §5's component-tree
  shape). Banner and breadcrumb go directly above the feature component; other reusable
  components (quick-links panel, tab container, resource grid) go wherever the VF page's
  actual layout placed the equivalent block — don't invent a new arrangement.
- This is true even if the page doesn't have live CMS content for a slot yet (most
  banners don't) — place `c:prmportalBanner` with just `bannerH1`/`bannerH2`/
  `bannerColor` typed directly (resolved from `PRM_Stylesheet_Banner.css` per §0.2,
  never guessed), and leave `contentKey` empty. An author can add the image/content
  later via the Builder's CMS content picker without touching code — that's the whole
  point of moving it out of the component, for banner/breadcrumb and every other
  CMS-backed reusable component alike.

### Phase 5 — Implement

Build one LWC bundle (`.html` / `.js` / `.css` / `.js-meta.xml`) plus the Apex service
(and its test class), applying every AD decision, every P-pattern, and every
lwc-architecture/security-model rule loaded in Phase 2, **and** the platform guardrails
below (5A for the LWC, 5B for the Apex). These guardrails are stable regardless of
project docs — apply them always.

#### 5A — LWC build rules (from `experience-lwc-generate`)

Platform-mechanical (non-negotiable):

- `lwc:render-mode="light"` on the root template and `static renderMode = 'light'` in
  the JS class (LWR/Shadow-DOM requirement — global stylesheets won't apply otherwise).
- `lwc:if` / `lwc:elseif` / `lwc:else` only — never the deprecated `if:true`/`if:false`.
- Every `for:each` has `key={item.uniqueField}` — LWC throws at runtime without it.
- No SObjects over the wire — every `@AuraEnabled` method returns/accepts typed DTOs.
- No `jQuery`/DataTables/Bootstrap-JS/CDN/SOAP-toolkit/`apex.js` — all fail Lightning
  Web Security on LWR (why P5 exists).
- **Never create a `targetConfigs` `@api` property for a URL.** A URL exposed as a
  Builder-configurable design-time property freezes into the placed instance's own
  `attributes` block in `sfdc_cms__view/<View>/content.json` the moment an author drags
  the component onto a page — this is exactly the mechanism behind the frozen-attribute
  incident already documented in §0.2 (banner/breadcrumb URLs surviving a component-level
  fix because the *placed instance's* copy never updated). Any `@api` property this page
  needs that happens to be a URL must be resolved at runtime inside the component/service
  (site prefix + route slug, per the next rule) instead of being handed to Experience
  Builder as something an author types in — if a property genuinely needs to stay
  author-configurable, it should carry a route/slug *name* for the code to resolve, never
  a raw URL string.
- **Never hardcode the site prefix (e.g. `<site-prefix>`) or any other literal site-name
  path segment in LWC or Apex.** It's a per-org, per-site value that can change (a rename,
  a new site, a sandbox with a different prefix), and every hardcoded instance today is a
  latent break waiting for exactly that. Resolve it dynamically at runtime instead —
  `@salesforce/community/basePath` first; where that's unreliable (guest/early render, per
  Phase 5C step 2's existing note), read it from `PRMPortal_PortalContextService` — add a
  method there (e.g. `getSitePrefix()` / `getSiteBaseUrl()`, backed by the current
  `Network`/`Site` record, memoized the same way `getContext()` already is) rather than
  typing the literal segment into the component or the service. This applies to every new
  link/redirect this page builds, not only the ones Phase 5C's slug-resolution step already
  covers.
- **Default to base Lightning components** (`lightning-input`, `lightning-button`,
  `lightning-combobox`, `lightning-datatable`, `lightning-record-edit-form`, etc.) for
  every control they already cover — a hand-rolled `<input>`/`<button>`/custom dropdown is
  the exception that needs a stated reason (a shape no base component expresses), not the
  default reached for out of convenience. This was previously buried as a sub-bullet of
  the SLDS-priority order below; it's promoted here because it applies to every control on
  the page, not only ones inside a grid.
- **Never write `--` anywhere inside an HTML template comment's body (`<!-- ... -->`) —
  only the delimiters themselves may contain it.** Found on `prmportalDealRegistrationNew`:
  a multi-line comment written using this project's own ' -- ' em-dash convention (fine
  in Apex/JS `//` comments; invalid inside HTML `<!-- -->`) caused a parser to end the
  comment early and leak the remainder as literal visible page text. Write template
  comments with commas/colons/plain sentences instead — the org's own writing-style
  convention already prefers this everywhere except this one landmine spot.
- **No Bootstrap CSS either, and no other CSS framework.** The VF markup's
  `container`/`row`/`col-*`/`btn-*` classes describe layout _intent_ only — never carry
  those class names or a Bootstrap stylesheet into the LWC.
- **SLDS priority order — check this before writing a single custom CSS rule, but
  only after Phase 3.5 step 6's domain-sibling-convention check comes up empty.** If a
  sibling `prmportal*` page in this same domain already has an established custom-CSS
  convention for this shape of UI (e.g. Deal Registration's `col-xs-12`/`col-sm-*`
  Bootstrap-style grid port), reuse it verbatim instead — see Phase 3.5 step 6 and the
  `PRM_DealRegistrationDetail` incident in §0.2. This still holds for grid layout even
  after the `lightning-layout` rule below: an already-shipped sibling's custom-CSS grid
  convention wins over `lightning-layout` too, on that domain's pages, until/unless that
  domain's sibling pages are deliberately retrofitted. The order below is the fallback for
  a domain with no migrated sibling yet, not the default over an existing convention:**
  1. **Base Lightning components first** (`lightning-button`, `lightning-input`,
     `lightning-datatable`, `lightning-card`, `lightning-layout`, etc.) — they ship SLDS
     styling and behavior for free; don't hand-roll a control a base component already
     provides. **For any row/column grid layout specifically, `lightning-layout` +
     `lightning-layout-item` is the mandated mechanism** (`multiple-rows`, `size`/
     `small-device-size`/`medium-device-size`/`large-device-size` on each item for
     responsive column spans, `horizontal-align`/`vertical-align`/`pull-to-boundary` for
     alignment/gutters) — don't reach for `slds-grid`/`slds-col` utility classes or a
     hand-rolled float/flex CSS grid until `lightning-layout` genuinely can't express the
     shape needed (e.g. a non-row/column layout it has no attribute for).
  2. **SLDS utility classes second** (`slds-m-*`, `slds-p-*`, `slds-text-*`, `slds-box`,
     etc., plus `slds-grid`/`slds-col` only for the rare grid shape `lightning-layout`
     can't cover) for layout/spacing/typography that isn't already covered by a base
     component's own styling — these are Salesforce's own framework (not a third-party
     one like Bootstrap), so they're allowed and preferred over hand-written equivalents.
  3. **SLDS 2 styling hooks / `--dxp` custom properties third**, for brand colors and
     project-specific tokens (`docs/lwc-architecture.md §2`) — including SLDS 2's spacing/
     sizing hooks (`--slds-g-spacing-*`, `--slds-g-sizing-*`) for gutter/padding values
     inside a `lightning-layout` grid, in place of hardcoded pixel margins.
  4. **Component-scoped custom CSS last** — only for whatever's left after 1–3: the exact
     spacing/color/typography/breakpoint details a screenshot/computed-style capture
     reveals that SLDS's own defaults don't already match. This is where Phase 3's visual
     capture earns its keep — use it to spot the _gap_ between SLDS defaults and the VF
     page's actual rendered output, not to justify rewriting everything from scratch in
     custom CSS. **This tier never covers grid/column structure itself** — custom CSS here
     means spacing/color/typography *inside* a `lightning-layout` grid (or an existing
     domain sibling's custom-CSS grid convention per step 6 above), never a replacement for
     the grid mechanism. If a shape genuinely can't be expressed by `lightning-layout` and
     there's no domain sibling convention to reuse, stop and flag it rather than
     hand-rolling a float/flex CSS grid.
     Goal either way: the rendered LWC is visually indistinguishable from the original VF
     page, not merely "equivalent" — SLDS-first is how you get there with the least custom
     CSS to maintain, not an excuse to accept a looser visual match.

- **Exact alignment is a hard requirement, not a nice-to-have — "visually close" is not
  the bar.** Every label/value pair, column, and row must land at the same pixel
  position the VF page rendered it at (or the domain sibling convention it's ported
  from, per Phase 3.5 step 6), not an approximation that "reads fine." Two concrete,
  easy-to-miss CSS bugs caused real misalignment on `prmportalDealRegistrationDetail`,
  found only when the user visually compared a live screenshot against the VF page —
  check for both explicitly on every grid-based component built with this pattern:
  1. **Never let two width-setting grid classes collide on the same element.** An
     offset utility (`col-sm-offset-N`) is always applied alongside a width utility
     (`col-sm-N`) on the same element (e.g. `class="col-sm-offset-1 col-sm-2
control-label"`). If _both_ classes set the `width` property, one silently wins
     the entire property for that element — CSS does not merge two classes' values for
     the same property, the cascade picks one whole rule (equal specificity → last
     rule in source order wins). The bug found here: `.col-sm-offset-1` also set
     `width: auto`, which came after `.col-sm-2 { width: 16.66667% }` in the
     stylesheet and so won outright — every label box collapsed to shrink-to-fit its
     own text instead of a fixed column width, so each row's value started at a
     _different_ x position depending on that row's label text length. **The offset
     class must set `margin-left` only, never `width`** — let the paired `col-sm-N`
     class be the only rule controlling width for that element.
  2. **A fixed-width label column can silently wrap text the VF/reference render
     never wrapped**, especially longer all-caps labels (`PARTNER CONTACT:` wrapped
     to two lines inside a `col-sm-2` column here, while shorter labels in the same
     column width didn't). If the reference render shows a label on one line, add
     `white-space: nowrap` to that label/column — safe to do broadly on
     `text-align: right` label columns specifically, since an over-length label then
     overflows further _away_ from its anchored right edge (left, off the column),
     never into the value column to its right; don't assume a given column width will
     naturally fit every label just because most of them do.
  3. **A shared generic element-selector rule can out-rank a more specific class rule
     for one particular element, because an attribute/type selector beats a plain class
     selector in specificity regardless of source order.** Found on
     `prmportalDealRegistrationNew`: a generic `input[type="text"], input[type="email"],
..., input[type="number"], select, textarea { ... }` base-style rule silently won
     over `.cv-amount-pill`'s intended rounded/narrow pill styling for the page's one
     `type="number"` field, rendering it as a plain square full-width box instead —
     `input[type="number"]` outranks `.cv-amount-pill` no matter which comes later in
     the file. Before adding an element/attribute selector (`input[type=...]`, `a[href]`,
     etc.) to a shared generic rule, check whether any element matching it also needs a
     different, more specific class-based treatment elsewhere on the page — if so,
     exclude that selector from the generic rule rather than trying to out-specificity
     it later.
  4. **A missing or mismatched closing tag in a hand-rolled floated grid can make a
     later section silently shift position, but only once some unrelated conditional
     field changes how much floated width is left on the line.** Found on the same
     page: a `<div class="col-xs-12">` wrapping a whole floated field section had no
     closing tag, so the next section rendered as its last child instead of a sibling
     and never got cleared by that div's own clearfix — invisible until checking one
     specific optional checkbox added one more floated field and changed the leftover
     space on that line, visibly pushing the next section sideways. When a report is
     "section X moves/breaks depending on toggle Y" with no console error and no
     obviously-wrong CSS value, verify div-tag _nesting_ first (open/close counts can
     match overall while the nesting itself is still wrong).
     All four of these are silent — no console error, no broken functionality, nothing an
     Apex test or Jest suite catches — the layout just quietly renders wrong. See the new
     mandatory Phase 6 visual-parity check below, added specifically because nothing in
     the original Phase 6 would have caught any of them before a human looked at it.

Quality (validate before calling the component done — see Phase 6):

- Use `@wire` for reactive read-only data; imperative Apex calls for explicit actions
  and DML paths. Prefer LDS/base record components over reinventing controls.
- No hardcoded colors — use SLDS 2 styling hooks / CSS custom properties (this project
  already uses `--dxp` hooks for branding, `docs/lwc-architecture.md §2`).
- No rerender loops in `renderedCallback()`; keep `@track`/getter-driven reactivity
  simple and avoid unnecessary DOM churn.
- Accessible by default: no inaccessible custom UI — semantic markup, ARIA where a base
  component doesn't already cover it, keyboard navigable, WCAG AA (project requirement,
  `docs/lwc-architecture.md §10`).
- Component communication stays explicit and minimal: `@api` down / `CustomEvent` up
  for parent-child; Lightning Message Service for cross-tree (never a global mutable
  store, never the retired custom `pubsub`).
- **Every typeahead/suggestion-list/dropdown-panel component gets click-outside-to-close
  by default, not only a "select a result" handler.** Found on
  `prmportalDealRegistrationNew`: three independent lookups (Reseller Account, Partner
  AE Contact, Partner SE Contact) all had the identical gap — the suggestion list only
  ever closed when a result was clicked, never on an outside click — because no
  standard pattern existed to reuse, so it was missed three separate times in the same
  component. Standard shape for a light-DOM component (`renderMode = 'light'`, so
  `this.querySelector` reaches real DOM elements directly, no `this.template` needed):
  ```js
  connectedCallback() {
    document.addEventListener('click', this.handleOutsideClick);
  }
  disconnectedCallback() {
    document.removeEventListener('click', this.handleOutsideClick);
  }
  // Class-field arrow function, not a bound method created per-call or an inline
  // arrow passed to addEventListener -- either of those can never be removed again
  // with the exact same reference, so disconnectedCallback's removeEventListener
  // would silently no-op and leak the listener.
  handleOutsideClick = (event) => {
    if (this.showSuggestions && !this.querySelector('.my-lookup-wrapper')?.contains(event.target)) {
      this.showSuggestions = false;
    }
  };
  ```
  Apply this to every lookup/typeahead a page has, not just the one a bug report named
  — check every other dropdown-style panel on the same page for the identical gap in
  the same pass.
- All user-facing text via custom labels — no hardcoded strings in HTML/JS (i18n-ready
  per project convention even though only English ships this phase).
- Jest test per component: minimum happy-path + entitlement-hidden state (project bar,
  `docs/lwc-architecture.md §10`). Use the async rendering helpers pattern from
  `references/lwc-generate/references/jest-testing.md` — don't hand-roll
  timing hacks.
- Full depth (SLDS2 blueprints, performance/lazy-load, LMS patterns, Flow-screen
  integration, TypeScript components): `references/lwc-generate/references/`.

#### 5B — Apex build rules (from `platform-apex-generate`)

Hard-stop constraints — stop and explain before proceeding if violated:

| Constraint                                                     | Rationale                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| SOQL and DML outside loops                                     | Governor limits (100 queries / 150 DML)                                   |
| Sharing keyword declared on every class                        | Prevent unintended `without sharing` defaults                             |
| Bind variables for all dynamic SOQL with user input            | Prevent SOQL injection                                                    |
| Apex-native collections (`List`/`Map`/`Set`), never Java types | Compile correctness                                                       |
| Always handle exceptions (log, rethrow, or recover)            | Prevent silent failures                                                   |
| No `@future` in new code                                       | Use Queueable + `System.Finalizer` instead (chains, non-primitive params) |
| No `System.debug()` on main code paths                         | CPU cost even when logging is off                                         |
| Custom Metadata/Labels/describes instead of hardcoded Ids      | Org portability                                                           |

Bulkification & SOQL: public APIs accept collections (single-record overloads delegate
to the bulk method); `Map<Id, SObject>` / `Map<Id, List<SObject>>` for lookups and
parent-child grouping; `Set<Id>` for dedup; relationship subqueries over separate
queries; `AggregateResult`/`GROUP BY` for rollups instead of looping and counting;
selective `WHERE` on indexed fields; explicit field lists (no `SELECT *`, it doesn't
exist); `LIMIT`/`ORDER BY` for bounded, deterministic results.

Security (this project's L1 platform layer, `docs/security-model.md §2`):
`with sharing` by default (the one deliberate `without sharing` provisioning service is
already named in `docs/security-model.md §6` — don't add a second one); `WITH USER_MODE`
in SOQL / `AccessLevel.USER_MODE` for DML, or explicit `Security.stripInaccessible` on
every DTO returned (this project's stated convention); `AuraHandledException` for every
`@AuraEnabled` user-facing error (no internal details leaked); every write method
re-checks entitlement + impersonation server-side regardless of what the client passed
(L2, `docs/security-model.md §8` — never trust client-passed access).

**Four hard-stop rules added after real incidents on this project — not
theoretical, all four actually happened and had to be fixed:**

1. **Never use `without sharing` + `AccessLevel.SYSTEM_MODE` (or
   `WITH SECURITY_ENFORCED` removal) to make an FLS/sharing compile or runtime
   error "go away."** A real regression on `PRM_DealRegistrationSearchCtrl`
   did exactly this to route around a sharing error — the underlying query has
   no `WHERE` clause at all, so its _entire_ security boundary is the org's
   sharing rules on that object, enforced only when the class runs
   `with sharing`. The fix bypassed that boundary and returned every partner's
   records to every other partner: a real cross-tenant data leak, not a style
   violation. If a query needs `with sharing` to be correct, the fix for an
   FLS/sharing error is almost always to **delegate to the existing engine
   method that already runs under the right sharing context** (per Phase 4's
   thin-call-through rule), not to loosen the new wrapper's own access level.
2. **`Site.login`, `Site.forgotPassword`, `Site.changePassword`,
   `PageReference`, and the entire `ApexPages.*` namespace have no LWC
   equivalent, but calling `Site.login` FROM an `@AuraEnabled` Apex method
   (invoked by a custom Lightning login-page component) is a real, officially
   supported pattern** — don't conclude it "can't be done" the way an earlier
   draft of this project's own D9 domain doc did. The correct shape:
   ```apex
   @AuraEnabled
   public static String login(String username, String password, String startUrl) {
       String redirectUrl;
       try {
           redirectUrl = Site.login(username, password, startUrl)?.getUrl();
       } catch (Exception e) {
           throw new AuraHandledException('Login failed.'); // never leak the real reason to a guest
       }
       if (redirectUrl == null) {
           throw new AuraHandledException('Login failed.');
       }
       return redirectUrl;
   }
   ```
   Resolve `.getUrl()` **inline, in the same expression** — never declare a
   `PageReference pr;` variable and never write `ApexPages.PageReference`
   (that type does not exist; a real, plausible-looking, non-compiling guess
   seen verbatim in this project — the actual type is the bare `PageReference`
   global). The client then does `window.location.href = redirectUrl` itself
   — that's the LWC analogue of a VF action method returning a `PageReference`.
3. **A guest-reachable page's Apex classes need explicit guest-profile access
   — new classes never get it automatically.** Every `@AuraEnabled` class
   called from a login/self-registration/other-guest-context LWC must have
   `classAccesses` with `<enabled>true</enabled>` added to that Network's
   guest profile (`force-app/main/default/profiles/<Network Name> Profile.
profile-meta.xml`) as part of this same change — otherwise every call
   fails with a generic `400 "The Apex request is invalid"` from
   `webruntime/api/apex/execute`, which reads exactly like a code bug (and
   was chased as one for several turns on this project) but is actually a
   one-line metadata gap. Check this any time a new/extended class is called
   from a page this skill classifies as guest-reachable (Phase 1) — see Phase
   6 for the explicit validate step.
4. **Never call `PRM_Security` directly from new/extended Apex for an entitlement or
   security flag — always through `PRMPortal_PortalContextService`.** A real
   regression on this project (`PRMPortal_DealRegistrationNewController`) called
   `PRM_Security.IsDistributor`/`IsReseller`/`IsPY24Active`/`getCanAccessDealRegistration()`/
   `getCanRegisterAsProxy()`/`PRM_Security.DeclaredDistributor`/etc. directly instead of
   through the façade that already exists for exactly this purpose (`docs/security-model.md
§2`), defeating the entire point of having one seam. The pattern every new/extended
   service must follow instead:
   - Fetch it once per method: `PRMPortal_PortalContext ctx =
PRMPortal_PortalContextService.getContext();` — cheap after the first call in a
     transaction (`buildContext()` is memoized statically inside the service).
   - **Entitlement checks** → `ctx.hasFeature('<key>')`, never
     `new PRM_Security().getCanAccessX()` / `getCanRegisterAsProxy()` etc. directly. If
     the VF page gates on a `PRM_Security` getter with **no** matching key in
     `FEATURE_CATALOG` yet, add one there (one map entry + one `when` arm in
     `invokeGetter()`) — don't call the getter directly instead of a two-line catalog edit.
   - **Relationship-shape checks** (Distributor/Reseller/Aggregator/OEM/AllianceTechnology/
     contracted-status/etc.) → `ctx.hasRelationshipType('<Type>')`, reading
     `relationshipTypes` (built by `resolveRelationshipTypes()`). If the VF page reads a
     relationship-shape `PRM_Security` static with no matching tag yet, **add a tag to
     `resolveRelationshipTypes()`** — one line, same pattern as the existing
     `Distributor`/`DistributorContracted`/`Reseller`/`DirectReseller`/`Aggregator`/`OEM`/
     `AllianceTechnology`/`ServiceProviderAggregator`/`MSPAggregatorOrSubMSP` tags — rather
     than adding a new dedicated boolean field to `PRMPortal_PortalContext` (which would
     duplicate the same fact in two shapes) or reading `PRM_Security` directly.
   - **Anything else the engine derives** (a scalar/geography/program value, not a
     type-tag or entitlement — e.g. a fiscal-year-active flag, a country-eligibility
     list, a declared-distributor Id) → a plain field on `PRMPortal_PortalContext`, set
     in `PRMPortal_PortalContextService.mapIdentity()` (or its own `resolveX()` helper
     if the derivation takes more than one line — same shape as `resolvePartnerTier()`).
     Never invent a new business rule while doing this — the derivation must be the
     exact formula the VF controller/engine already uses, just relocated, so every
     caller shares one derivation instead of re-deriving it ad hoc.
   - Raw `PRM_Security.u`/Contact/Account record-field reads (name, email, phone,
     billing address, `IsPortalAccessRestricted__c`, etc.) are **not** flags and are
     unaffected by this rule — `PortalContext` is an identity/entitlement summary, not
     a full Account/Contact mirror; keep reading those fields directly off
     `PRM_Security.u` (or a fresh query) as before.
   - `requireFeature()`/`requireNotImpersonating()` remain the L2 server-side gate for
     writes (`docs/security-model.md §2`) — this rule is about _how_ a service reads a
     flag, not a replacement for that separate enforcement call.
5. **Never issue a standalone/narrow SOQL query for a single restricted-license
   relationship field — reuse the value already loaded on `PRM_Security.u` instead.**
   A real regression on `PRMPortal_DealRegDetailController.isCurrentUserRoleManager()`:
   a query written as `SELECT UserRole.PortalRole FROM User WHERE Id =
:UserInfo.getUserId()` — selecting only that one relationship field — threw
   `System.QueryException: Didn't understand relationship 'UserRole' in field path`
   for a real, live PowerPartner-licensed portal user, 100% of the time, not
   intermittently. The identical field path resolved without error moments earlier in
   the same transaction, inside `PRM_Security`'s own static-init query, which selects
   `UserRole.PortalRole` alongside roughly 25 other fields for that same user. The
   query's _shape_ (how many other fields ride alongside the restricted relationship),
   not just the field path or the user's license type, determines whether this
   resolves — don't assume a minimal, "just the one field I need" query is always
   safer or cheaper; for a restricted-license relationship field it can be the one that
   breaks. The fix is never to pad a query with unrelated fields to work around this —
   it's to **not write a second query at all** when `PRM_Security.u` (`public static`,
   populated once per transaction by that same static initializer for every
   PowerPartner user, and already guaranteed populated by the time any of this
   pipeline's Apex runs, since every new service already constructs a `PRM_Security()`
   for its entitlement check per rule 4) already carries the exact fact needed on a
   query shape already proven to work. Applies to any `User.UserRole.*` field path, and
   plausibly to other restricted-license relationship fields this project hasn't hit
   yet — if a new narrow query on a `User`/`Contact`/`Account` relationship field
   throws this exact error for a portal user but works for an internal/admin user,
   suspect the query's field count/shape before suspecting FLS, CRUD, or the field
   path itself, and check whether `PRM_Security.u` already carries the same value
   before writing any replacement query.

Error handling: catch specific exceptions before generic `Exception`; only wrap
try/catch around code that can actually throw (DML, callouts, JSON parsing, casts);
preserve exception cause chains (`new CustomException('msg', cause)`); rethrow as
`AuraHandledException` at the `@AuraEnabled` boundary.

Null safety: guard clauses at the top of public methods; return empty collections
instead of `null`; safe navigation (`?.`); never dereference `map.get(key)` inline
without a presence check first; `String.isBlank(value)` over manual null/empty checks.

Naming (project convention wins — `<Domain>Service` per `docs/component-inventory.md §3`
— fall back to §5.2 below only for artifact types the project docs don't already name).

ApexDoc required on the class header and every `public`/`global` method (brief
description + `@param`/`@return`/`@throws`).

Code structure: single responsibility per class, ~500-line soft ceiling; return-early
validation; extract helpers over ~40 lines; enforce single-level abstraction —
Trigger routes only, Handler/Service orchestrates (no inline SOQL/DML/HTTP), Domain
holds business rules on in-memory data only, Data/Integration layer owns SOQL/DML/HTTP.

Async decision (when a domain needs background work — e.g. MAF PDF generation, D3):
Queueable is the default (job id, chaining, `System.Finalizer` for cleanup); Batch only
for very large datasets; Scheduled Flow/Schedulable for recurring jobs; never `@future`
in new code (hard-stop above).

Full per-type templates (Service/Selector/Domain/Batch/Queueable/Schedulable/DTO/
Utility/Interface/Abstract/Exception/Trigger/TriggerAction/Invocable/RestResource/
`@AuraEnabled` controller): `references/apex-generate/assets/*.cls` +
`references/apex-generate/references/*.cls` — read the matching template
before authoring a class of that type; don't reinvent the shape from scratch.

### Phase 5C — Assemble the LWR page (new — the part skill4.0 skipped)

The LWC bundle from 5A/5B is not a page by itself — it has to be placed on the site's
route+view, alongside its own banner/breadcrumb (Phase 4.1), before it's reachable at
all. This reuses `vf-to-lwr-cms-page` §5's mechanics exactly; read that section first
if this is your first time touching `sfdc_cms__view`/`sfdc_cms__route` metadata.

1. **Find or create the route+view.** Every live page is deployable source at
   `force-app/main/default/digitalExperiences/site/THROWAWAY1/sfdc_cms__route/<Name>__c/`
   and `.../sfdc_cms__view/<Name>/`. If migrating an existing placeholder page, both
   already exist — edit `sfdc_cms__view/<Name>/content.json` in place. If genuinely new,
   copy a structurally-similar sibling view+route pair and follow
   `vf-to-lwr-cms-page` §5 Phase 5 Path B's id/UUID rules (every node `id` must be
   unique per page and match `^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-
[0-9a-f]{12}|[A-Z0-9]{28})$` — a hand-typed mnemonic prefix containing a non-hex
   letter like `g` fails deploy).
2. **Resolve the real URL slug before writing anything, and never hardcode the site
   prefix.** `grep -o '"urlName" *: *"[^"]*"'` across this site's live
   `sfdc_cms__route/*/content.json` and use the actual live value for every internal
   link this page needs (its own route, any "back to search"/"cancel" link, any
   nav-sibling link) — never assume a slug from the VF page name
   (`PRM_DealRegistrationSearch` → the real slug is `deal-registration`, not
   `/PRM_DealRegistrationSearch` or a guessed kebab-case of the page name). Separately,
   **never write the site's prefix segment (e.g. `<site-prefix>`) as a literal string** —
   it's a per-org/per-site value that can change on a rename or in a different org, and a
   hardcoded copy is a silent break waiting to happen the day it does. Resolve it at
   runtime: `@salesforce/community/basePath` first; where that's unreliable (guest/early
   render, before the community context is fully hydrated), call
   `PRMPortal_PortalContextService`'s site-prefix method instead — add one
   (`getSitePrefix()` / `getSiteBaseUrl()`, derived from the current `Network`/`Site`
   record, memoized the same way `getContext()` already is) if it doesn't exist yet, so
   every page reaches for the same seam rather than each one guessing its own fallback.
   Concatenate that resolved prefix with the grepped slug to build the final link — never
   the slug alone, and never a prefix typed in by hand. If the target page hasn't been
   migrated yet, point at its legacy VF path instead (`/PRM_Something`) and note it as a
   follow-up in the Phase 8 report — don't invent a slug for a page that doesn't exist on
   either site yet.
3. **Place every matched component from Phase 3.5 as its own sibling** in the same
   column, in the same order the VF page actually rendered them: `c:prmportalBanner`
   first (attributes: `bannerH1`, `bannerH2`, `bannerColor` resolved per Phase 4.1 —
   leave `contentKey` empty unless a real CMS image record already exists, per
   `vf-to-lwr-cms-page` §2), then `c:prmportalBreadcrumb` (`showLink1..N`/`link1..NLabel`/
   `link1..NLink` — same crumb trail the VF page's `<c:PRM_Breadcrumb>` call had, with
   every link resolved to a real slug per step 2), then any other reusable component
   Phase 3.5 matched (`c:prmportalQuickLinks`, `c:prmportalTabContainer`,
   `c:prmportalFilterableResourceGrid`, etc., wired with their real, verified
   properties — never guessed ones), then the feature component itself with only its
   genuinely functional `@api` properties (not banner/breadcrumb/quick-links/tab data —
   none of that belongs to it per Phase 4.1).
4. **If the feature component was already placed on this page before this change**
   (a fix/rebuild, not a first build): the placed instance's `attributes` block in
   `content.json` has its **own frozen copy** of every `@api` property value from
   whenever it was first dragged onto the page — independent of whatever default you
   just fixed in the component's `.js`/`.js-meta.xml`. **Read the current
   `content.json`, diff its `attributes` against the component's current, corrected
   defaults, and fix any that still hold a stale/retired value** (this exact gap was
   found on both Deal Registration pages: the component defaults were fixed but the
   already-placed instances still had `/PRM_Sales_Overview`/`/PRM_GetAQuote`/etc.
   baked in). Fixing the component alone is not sufficient.
5. Validate JSON structure (parse + sanity-check node/definition counts, per
   `vf-to-lwr-cms-page` §5's warning about structurally-wrong-but-valid JSON), deploy,
   and visually confirm on the live route before calling this phase done — same
   Phase 5/7/8 discipline as the static-page skill.

### Phase 6 — Validate (do this before reporting; not optional)

Writing files is the midpoint, not the finish line.

1. **Static analysis** — run the Apex code analyzer (`run_code_analyzer` MCP tool, or
   `sf code-analyzer run --target <target>` fallback) on every generated/updated `.cls`.
   Remediate all `sev0`/`sev1`/`sev2` violations; re-run until clean. If unavailable,
   record `run_code_analyzer=unavailable: <reason>` in the report — don't skip silently.
2. **Apex tests** — run org tests including the new/updated `{ClassName}Test` via
   `sf apex run test` or the MCP equivalent. Capture pass/fail counts and coverage.
   Entitlement/impersonation negative tests are required, not optional, per
   `docs/lwc-architecture.md §10`.
3. **Jest tests** — run the LWC's Jest suite. Minimum: happy path + entitlement-hidden
   state (project bar). If the skill's 165-point scoring rubric applies
   (`references/lwc-generate/references/scoring-and-testing.md`), note the
   score band in the report.
4. Capture verbatim tool output for both Analyzer and Testing lines in the Phase 8
   report — a report missing either line, or asserting success without having attempted
   the tool call, is incomplete.
5. **Guest Apex access check — required whenever this page is guest-reachable**
   (login, self-registration, forgot-password, or any other page a non-authenticated
   user can hit). For every class this page calls that is new or newly-extended, query
   or grep `force-app/main/default/profiles/<Network Name> Profile.profile-meta.xml`
   for a `<classAccesses>` block naming that class with `<enabled>true</enabled>`. If
   it's missing or `false`, add it — otherwise every call 400s with a generic "Apex
   request is invalid" that's easy to mistake for a code bug (5B rule 3). Record which
   classes were checked/fixed in the Phase 8 report even if none needed a change.
6. **If this page's Apex touches `Site.login`/`Site.forgotPassword`/`Site.
changePassword` or a query with no `WHERE` clause relying on sharing rules**,
   re-read 5B rules 1–2 and confirm neither shortcut (an `AccessLevel` override, a
   stray `ApexPages.*`/`PageReference` variable) crept in during implementation.
7. **`PRM_Security` direct-call check (5B rule 4).** `grep -n "PRM_Security\." ` the
   new/updated Apex class(es). Every hit must be one of: `PRM_Security.u` (or a field
   off it — `.Contact`/`.Contact.Account`/etc., raw record data, not a flag) — anything
   else (`getCanAccessX()`, `getCanRegisterAsProxy()`, `IsDistributor`, `IsReseller`,
   `IsPY24Active`, `DeclaredDistributor`, any other getter or static flag) is a
   violation. Fix each one by routing through `PRMPortal_PortalContextService`
   (`hasFeature`/`hasRelationshipType`/a plain `PortalContext` field), extending
   `FEATURE_CATALOG`/`resolveRelationshipTypes()`/`mapIdentity()` first if the value
   isn't on the DTO yet — never leave the direct call in place. Record the grep result
   (clean, or what was fixed) in the Phase 8 report.
8. **Narrow restricted-license relationship query check (5B rule 5).** For every new
   SOQL query this page's Apex adds that selects a `User.UserRole.*` field (or any
   other `User`/`Contact`/`Account` relationship field): does that query select the
   relationship field _and little/nothing else_? If so, and this page is reachable by
   a portal (`PowerPartner`/`CspLitePortal`/etc.) license, this is the rule 5 pattern —
   check whether `PRM_Security.u` already carries the same fact (grep
   `PRM_Security.cls`'s static-init query for the field) and read it off `.u` instead
   of keeping the standalone query. If the query genuinely can't be avoided (the fact
   isn't on `PRM_Security.u`), test it live against a real portal user, not only an
   Apex test `System.runAs()` — the incident this rule is based on reproduced in the
   live org every time but did not reliably surface the same way inside a test-context
   `runAs()` block, so a green Apex test suite is not sufficient evidence this pattern
   is safe. Record what was checked/fixed in the Phase 8 report.
9. **Visual-parity check — mandatory for every page/component this skill builds or
   restyles, not conditional on the user asking for it.** Nothing in steps 1–8 catches
   a layout that renders wrong but functions correctly — that gap is exactly how the
   two bugs in 5A's "Exact alignment is a hard requirement" bullet shipped undetected
   until a human visually compared a live screenshot against the VF page. Do this
   every time, immediately after deploying:
   - Load the built LWR page and Phase 3's captured VF screenshot side by side (same
     viewport width if possible).
   - Check specifically: does every row's value column start at the _same_ x position
     as the equivalent row above/below it (the offset/width-cascade bug)? Does every
     label render on the single line the reference did, with none wrapping (the
     nowrap bug)? Do colors, font, spacing, borders, and button styling match the
     domain sibling convention or VF source used as the reference (Phase 3.5 step 6 /
     5A)?
   - If this page has more than one distinct "shape" of grid row (e.g. one-label-pair
     rows vs two-label-pair rows, an optional section that only renders for some
     records), check alignment for _each shape_, not just the first row that happens
     to render — a misalignment can be specific to one row shape or one label's text
     length and invisible in a quick glance at the top of the page.
   - Don't declare this step done from reading the CSS alone — an offset/width
     cascade conflict and a wrapped label are both invisible in the source and only
     visible in the rendered output. If the environment can drive a browser
     (screenshot/inspect tools), use it; if it genuinely can't, say so explicitly in
     the Phase 8 report and ask the user to confirm visually before calling the page
     done, rather than asserting parity unverified.
   - Record what was checked and any fix made in the Phase 8 report (new report line
     below).
10. **HTML comment and tag-nesting sanity check — required for every `.html` template
    this phase writes or edits, not just the ones with a visible bug report.** Neither
    of these two failure modes throws a compile error, so nothing else in this phase
    catches them:
    - `grep` every `<!-- ... -->` block in the file for `--` appearing anywhere in its
      body (not just at the delimiters). If found, rewrite that comment with commas/
      colons instead — see the 5A hard-stop rule; a comment written with this
      project's own ' -- ' convention is exactly what makes this easy to introduce.
    - Count `<div` vs `</div>` (and any other element this page hand-rolls a floated
      grid with) — a numeric match is necessary but not sufficient, since nesting can
      still be wrong while counts agree; for any wrapper div around a floated field
      section, confirm its closing tag actually appears after every conditional
      (`lwc:if`) block nested inside it, not before. See the 5A alignment-bullet item
      4 incident — this exact gap shipped past every earlier phase undetected because
      the counts happened to still balance elsewhere in the file.
11. **Logic-parity check against Phase 3.6's inventory — required, not optional.**
    Nothing else in this phase confirms the new LWC/Apex actually makes the same
    decisions the VF page/controller made — the analyzer checks code quality, Apex/Jest
    tests only check what a test author thought to assert, and the visual-parity check
    (step 9) only covers what's rendered, not what's computed or saved. Walk Phase 3.6's
    numbered inventory item by item against the actual built code:
    - For each conditional branch, find the equivalent LWC/Apex condition and confirm
      the same field, operator, and comparison value — not just "a similar-looking
      check somewhere."
    - For each multi-check validation, confirm the new code evaluates them in the same
      order, so the same error surfaces first when more than one check would fail.
    - For each field default/computed value, confirm the new Apex writes the exact same
      literal value/string on the exact same condition — especially any value Phase 1's
      domain doc flagged as Flow/Trigger-significant.
    - For each `PRM_Security`-driven branch, confirm the equivalent `hasFeature`/
      `hasRelationshipType` check (per 5B rule 4) gates the identical UI element or save
      path, not just that the flag exists somewhere in `PortalContext`.
    - For each error message, confirm the same condition still produces the same
      message text (or a deliberately approved copy change, not a silent rewrite).
    - Confirm every item Phase 3.6 marked "intentionally not ported" has a corresponding
      note in this run's Phase 8 report, so a reviewer can see it was a decision, not an
      oversight.
    Any mismatch found here is a defect to fix before reporting done, not a note for a
    follow-up — this is the pipeline's only explicit checkpoint for functional parity
    with the original VF/Apex logic, so treat a gap found here with the same weight as a
    failing Apex test. Record the item count checked and anything fixed in the Phase 8
    report (new report line below).
12. **Authoring-rule checks (targetConfig URLs, hardcoded site prefix, grid CSS, base
    components) — required for every LWC/Apex this phase creates or edits.**
    - `grep` the component's `.js-meta.xml` for a `<targetConfig>` block containing a
      `<property>` whose `type` is `String` and whose `name`/`label`/`description`
      suggests a URL (`url`, `link`, `href`, `path`, `redirect`, etc.). Any hit is a
      violation — remove the property and resolve that value at runtime instead.
    - `grep -in "<site-prefix>"` the new/updated `.html`/`.js`/`.cls` files for a literal
      site-prefix string used as part of a path/URL (a plain content reference like a
      label or CMS content title is not a violation — a hardcoded path segment is). Any
      hit must be replaced with the runtime resolution path (basePath, falling back to
      `PRMPortal_PortalContextService`'s site-prefix method).
    - `grep` the component's `.css` for `float:`, `display: flex`/`display:flex`, or a
      hand-rolled `col-`/`row`/`grid`-named class defining `width`/`flex`/`float` that
      isn't the reuse of an already-approved domain-sibling convention (Phase 3.5 step
      6) — any other hit means the grid was hand-rolled in CSS instead of
      `lightning-layout`, a violation of the sharpened 5A grid rule.
    - Skim the `.html` for hand-rolled `<input>`/`<button>`/`<select>`/custom dropdown
      markup where a base Lightning component (`lightning-input`/`lightning-button`/
      `lightning-combobox`/etc.) covers the identical shape — any such instance without a
      stated reason (a shape the base component genuinely can't express) is a violation.
    Record what was checked and anything fixed in the Phase 8 report (new report line
    below).

### Phase 7 — Self-check against this run's guardrails

Before declaring the migration done, write out one checklist line per: AD decision
loaded in Phase 2.1, P-pattern loaded in Phase 2.2, rule read from
`lwc-architecture.md`/`security-model.md` in Phase 2.3–2.4, every reusable component
matched (or explicitly not found) in Phase 3.5, and every 5A/5B rule that applies to
this page — then verify the actual output against each line explicitly. A checklist
copied from a previous run is not sufficient if `docs/` has changed since. Specifically
re-check: does the feature component's template contain any markup that duplicates a
Phase 3.5 match instead of placing that component (Phase 4.1's failure mode)? Has every
item in Phase 3.6's logic-parity inventory been explicitly re-verified against the built
output (Phase 6 step 11), not assumed carried over from the plan? Has Phase 6 step 12's
four authoring-rule greps (targetConfig URLs, hardcoded `<site-prefix>` site prefix,
hand-rolled grid CSS instead of `lightning-layout`, hand-rolled controls a base Lightning
component already covers) actually been run against this run's output, not skipped as
"probably fine"?

### Phase 8 — Flag gaps, don't guess, then report

1. Check `docs/open-questions-for-client.md` for anything touching this domain (e.g. KPI
   compute model, persona sign-off, MFA enforcement). If the page intersects an open
   item, call it out as an explicit assumption/risk in the handoff instead of silently
   picking an answer.
2. Report in this order:

```text
Migration: <VF page> → <LWC bundle> + <Apex service>
Domain: <D#> — <one-line summary of what changed>
Reuse (Phase 3.5): <components matched and placed, e.g. prmportalDataTable, prmportalQuickLinks> — new gap built: <what the feature component actually covers and why nothing existing matched> — component-inventory.md §2.1 refresh needed: <yes, new component <name> / no>
LWC: <component(s) created/updated> — pattern: <wire/apex/graphql/lms> — a11y/SLDS2/Jest: <status>
Apex: <class(es) created/updated> — design: <pattern/framework choices>
Page assembly: <route/view slug> — banner: <placed w/ props | needs CMS image> — breadcrumb: <placed w/ crumbs> — other reused components: <placed w/ props> — placed-instance attributes reconciled: <yes/no, what was stale>
Guest Apex access: <classes checked, any classAccesses added, or "n/a — not guest-reachable">
PRM_Security direct-call check: <clean — only raw PRM_Security.u record reads | fixed: <what was routed through PRMPortal_PortalContextService, what was added to FEATURE_CATALOG/resolveRelationshipTypes()/PortalContext>>
Logic-parity check: <N items verified from Phase 3.6's inventory — mismatches found/fixed: <list, or "none"> — intentionally-not-ported items: <list w/ doc citation, or "none">>
Visual-parity check: <compared against <VF screenshot | domain sibling> — alignment/wrapping/color/spacing confirmed per row shape, or "unable to render a browser — needs user visual confirmation" with what was checked from source alone>
Authoring-rule check: <targetConfig-URL grep: clean/fixed — hardcoded-'<site-prefix>' grep: clean/fixed — grid-CSS grep: clean/fixed (lightning-layout used) — base-component check: clean/fixed, or "n/a" per item with why>
Files: <paths>
Guardrails applied: <AD-#s, P-#s, security-model layers this page touches>
Analyzer: <REQUIRED — actual run_code_analyzer output, or "unavailable: <reason>">
Testing: <REQUIRED — actual Apex + Jest pass/fail + coverage, or "unavailable: <reason>">
Risks / open questions: <anything flagged against open-questions-for-client.md>
Next step: <deploy, republish (LWR release model, solution-architecture.md §5), or follow-up>
```


## 4. File paths (stable regardless of docs content)

| Asset                                                                             | Path                                                                                                                                                                                     |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VF source pages                                                                   | `force-app/main/default/pages/*.page`                                                                                                                                                    |
| VF shared components                                                              | `force-app/main/default/pages/../components/PRM_*.component` (see `component-inventory.md §1.3`)                                                                                         |
| Existing reusable `prmportal*` components (check before building new — Phase 3.5) | `PRMPortal/main/default/lwc/` (its own SFDX package directory, not `force-app` — moved 2026-07-28, `docs/component-inventory.md §2.1`)                                                   |
| New LWC bundles                                                                   | `PRMPortal/main/default/lwc/<name>/` — **not** `force-app` (that tree is ~11.5k pre-existing/unrelated org LWCs, `lwc*`/`cqc*` prefixed)                                                 |
| New/extended Apex service (`PRMPortal_`-prefixed)                                 | `PRMPortal/main/default/classes/<Domain>Service.cls` (+ `_Test.cls`) — **not** `force-app`; untouched engine classes stay where they already are under `force-app/main/default/classes/` |
| LWR route + view (page composition, Phase 5C)                                     | `force-app/main/default/digitalExperiences/site/THROWAWAY1/sfdc_cms__route/<Name>__c/content.json` + `.../sfdc_cms__view/<Name>/content.json`                                            |
| Guest profile (`classAccesses`, Phase 6 step 5)                                   | `force-app/main/default/profiles/<Network Name> Profile.profile-meta.xml`                                                                                                                |
| All architecture docs                                                             | `docs/` (this skill's only source of truth for project facts — see §2 above)                                                                                                             |
| Chrome component contract + CMS page mechanics                                    | `references/vf-to-lwr-cms-page.md`                                                                                                                                                         |
| LWC best-practice deep reference                                                  | `references/lwc-generate/` (`SKILL.md`, `references/`, `assets/`)                                                                                                            |
| Apex best-practice deep reference                                                 | `references/apex-generate/` (`SKILL.md`, `references/`, `assets/`)                                                                                                             |


## 5.1 Data access decision table (PICKLES mindset, from `experience-lwc-generate`)

| Need                                    | Default pattern                                                                              |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| single-record UI                        | LDS / `getRecord`                                                                            |
| simple CRUD form                        | base record form components (`lightning-record-edit-form`)                                   |
| complex server query / list / aggregate | Apex `@AuraEnabled(cacheable=true)`                                                          |
| related graph data                      | GraphQL wire adapter (rare in this project; most reads go through the domain service façade) |
| cross-DOM communication                 | Lightning Message Service                                                                    |

## 5.2 Generic Apex naming fallback (only when the project docs don't already name the artifact)

All new/extended Apex for this rebuild carries the locked `PRMPortal_` prefix ahead of
the pattern below (§4/Phase 4).

| Type                                                    | Pattern                              | Example                                                  |
| ------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------- |
| Service                                                 | `PRMPortal_{Domain}Service`          | `PRMPortal_FundsService`                                 |
| Controller (`@AuraEnabled` façade, existing convention) | `PRMPortal_{Domain}Controller`       | `PRMPortal_DealRegistrationSearchController`             |
| Selector                                                | `PRMPortal_{SObject}Selector`        | `PRMPortal_FundsRequestSelector`                         |
| Domain (business-rule layer)                            | `PRMPortal_{SObject}Domain`          | `PRMPortal_DealRegistrationDomain`                       |
| Batch                                                   | `PRMPortal_{Descriptive}Batch`       | `PRMPortal_KpiRollupBatch`                               |
| Queueable                                               | `PRMPortal_{Descriptive}Queueable`   | `PRMPortal_MafPdfGenerationQueueable`                    |
| Schedulable                                             | `PRMPortal_{Descriptive}Schedulable` | `PRMPortal_NightlySummarySchedulable`                    |
| DTO                                                     | `PRMPortal_{Descriptive}DTO`         | `PRMPortal_FundsRequestDTO`                              |
| Wrapper                                                 | `PRMPortal_{Descriptive}Wrapper`     | `PRMPortal_KpiMetricWrapper`                             |
| Utility                                                 | `PRMPortal_{Descriptive}Util`        | `PRMPortal_DateUtil`                                     |
| Interface                                               | `IPRMPortal_{Descriptive}`           | `IPRMPortal_NotificationService`                         |
| Exception                                               | `PRMPortal_{Descriptive}Exception`   | `PRMPortal_EntitlementException`                         |
| Trigger                                                 | not renamed                          | existing engine triggers stay as-is (untouched per AD-1) |

LWC bundle folders use the `prmportal` prefix directly (camelCase, no separator):
`prmportal{Feature}` — e.g. `prmportalDealRegistrationSearch`, `prmportalDataTable`.

Method/variable casing, constants, and layering rules are unchanged from
`platform-apex-generate` §"Naming Conventions"/"Code Structure & Architecture" — see 5B.


## 6. Why this exists alongside skill2.0, vf-to-lwr-cms-page, and the two authoring skills

`skill2.0` stays a pure router and is untouched — use it where a lighter-weight,
docs-only pass is enough. This skill (`vf-to-dynamic-lwc-page`, formerly `skill4.0`) is
the same router plus embedded, stable Salesforce/LWC/Apex quality guardrails, a real
validate step, and — new in this version — the same page-composition discipline
`vf-to-lwr-cms-page` already applies to static pages, now applied to dynamic ones:
banner/breadcrumb are page-level, assembled on the LWR view (Phase 5C), never
hardcoded inside the feature component. **Use `vf-to-lwr-cms-page` instead** if the
page is genuinely static/content-only (no Apex controller logic, no forms, no server
data — a `PRM_Security` access check alone doesn't make it dynamic); its own §0 has the
exact classification rule and points back here for anything that fails it.

Any fact that belongs to _this project_ (domain rules, AD list, P-pattern count,
feature-flag catalog) still comes only from `docs/` — inlining it here would drift the
moment `docs/` is updated. Only the Salesforce-platform rules in §5/5A/5B/5C, the
hard-won lessons in §0.2, and the file paths in §2/§4 are safe to treat as fixed in
this file — and even those should be re-verified against the live org/repo state
rather than trusted blindly forever, the same discipline `vf-to-lwr-cms-page` §5 asks
of itself.

---

<!-- ===================== PART 2: CMS Content Creator ===================== -->

# CMS Content Creator

Automates the repetitive part of what's currently a manual process on this
project: for a page built from `prmportalContentCard` (and `prmportalBanner`)
instances, every card's icon + title + body has to exist as one Salesforce
CMS content item before the component can render it. Today that's done by
hand, one item at a time, in CMS Workspaces. This skill turns "here's the
page design" into a ready-to-import batch of content plus the exact
component wiring, instead of clicking through the UI per card.

## What this actually automates, and what it can't

Read this before doing anything else - it determines the whole plan:

- **Content *type* (schema)** - `leftContent`/`title`/`body`/etc. field
  definitions - is `ManagedContentType` metadata, deployable the same way as
  everything else in `force-app` (see
  `force-app/main/default/managedContentTypes/`). Fully automatable via a
  normal file write + deploy.
- **Content *items* (the data)** - the actual "Traditional backup assumes
  data is safe..." card text, one record per card - are **org data, not
  source-controlled metadata**. There is no `force-app` folder for these and
  no plain `sf project deploy` for them. The real automation paths are:
  1. **CMS bulk import** - a ZIP of JSON files in the enhanced-workspace CMS
     import format, uploaded via Content Management → Import in the Digital
     Experiences app. This is the only bulk/scripted path that doesn't
     require clicking "New" per card.
  2. Manual creation in CMS Workspaces, one item at a time (what's happening
     today).
  - **Before generating the import ZIP**, fetch the current, exact JSON
    schema for enhanced-workspace bulk import from Salesforce's live docs
    (search for "cms_import_content_json_enhanced" / "Salesforce CMS bulk
    import JSON enhanced workspace") rather than trusting a hardcoded
    example here - this is a Salesforce-owned format that can change between
    releases, and getting a field wrong fails the whole import silently or
    loudly depending on the error.
- **Publishing** the imported/created items to the site's channel, and
  **placing/configuring** the actual `prmportalContentCard`/`prmportalBanner`
  instances in Experience Builder with the resulting content keys, are
  separate manual steps this skill can hand you a checklist for but can't
  execute itself - both happen in the org's UI, not in this repo.

## The content-model contract (read this or the cards render empty)

`prmportalContentCard` and `prmportalBanner` don't know about any specific
content type. They both call `PRMPortal_CmsContentController.getCmsContent`,
which generically flattens *whatever* content type it's given using this
rule (see `PRMPortal/main/default/classes/PRMPortal_CmsContentController.cls`):

| Component reads | Comes from the content item's... |
|---|---|
| `content.title` | the type's title/name field (always present) |
| `content.bannerImageUrl` | the first field whose node name contains `banner` or `image` (case-insensitive) |
| `content.body` | a field node named exactly `body` (case-insensitive) |
| `content.fields[]` | every other field, generic key/value |

So **any content type works as long as it has a `body`-named RTE node and a
`banner`/`image`-named node for the icon** - it doesn't have to be a specific
type. Two options already exist in this project:

- **`News` (`sfdc_cms__news`)** - the standard type, already proven working
  (this is what's backing the current Cyber Resilience cards). Has `title`,
  `bannerImage`, `body` out of the box. Default choice if you just need more
  cards fast.
- **`Partner Resource`** (`force-app/main/default/managedContentTypes/PartnerResource.managedContentType-meta.xml`)
  - a custom type built during this work, but its node names are `title` /
    `description` / `leftContent` / `rightContent` - **it does NOT expose a
    `body` node**, so as-is it will NOT populate `prmportalContentCard`'s
    body text. Don't point a content-card automation at this type without
    either adding a `body`-named node to it, or building a different
    component that reads `leftContent`/`rightContent` explicitly. Flag this
    mismatch to the user rather than silently picking one.

If neither fits (e.g. you want a lean type with just `title` + `bannerImage`
+ `body` and nothing else), define a new `ManagedContentType` the same way
`PartnerResource` was built - see that file for the exact schema Salesforce
requires (one `NAMEFIELD` node, `isRequired: true` on it - deploys will
reject anything missing that).

## Phase 1 - Discover the cards

Given a live URL or a VF page name:

- **Live URL** (e.g. `https://<my-domain>--<sandbox>.sandbox.my.site.com/throwaway/cyber-resilience`):
  open it and read the rendered DOM for each card - icon `src`, heading text,
  body text/bullets. Note this requires an authenticated session; don't
  attempt to log in on the user's behalf, ask them to confirm access or
  supply the DOM directly (this project's own thread has precedent for the
  user pasting rendered DOM snippets when login-gated pages aren't
  reachable).
- **VF source page** (e.g. `force-app/main/default/pages/PRM_Cyber_Resilience.page`):
  read it directly. Each `.challenge-card` / `.whats-in-it-card` block maps
  to one card: the `<img src="{!URLFOR($Resource.X, '...')}">` is the icon
  asset, the `<h4><strong>` is the title, the `<ul>`/`<p>` is the body.

Produce one row per card: `{ title, iconAssetPathOrUrl, bodyHtml }`. Call out
the count and ask for confirmation before moving on if it's more than a
handful - CMS bulk import errors are easier to fix at 3 cards than at 15.

## Phase 2 - Confirm the target content type

- Default to `News` unless the user says otherwise or the cards need fields
  `News` doesn't have.
- If a custom type is genuinely needed, build/update the `ManagedContentType`
  file first, deploy it, and confirm it deployed before generating any
  content - authoring against a type that doesn't exist in the org yet fails
  at import, not at file-write time.

## Phase 3 - Author the content

- Confirm (or create) a CMS folder named for the page (e.g. "Cyber
  Resilience") in the target CMS workspace - folders organize content for
  authors only, they don't affect channel delivery, but they're how "one
  folder per page" stays discoverable as more pages accumulate content.
- For icons: each card's image needs to exist as CMS-deliverable media
  first - either a CMS Image content item, or an image reference field value
  the type accepts. Icons currently living in a static resource (e.g.
  `PRM_FY27_Q1_Icons`) need pulling out and re-uploading as CMS assets; they
  aren't reachable directly from a content item's `bannerImage` field.
- Build the bulk-import ZIP (JSON per Phase-1 row, mapped to the confirmed
  type's node names, images referenced per the live-fetched schema from
  Phase 0) and import it via Content Management → Import. Fall back to
  one-by-one manual creation if the batch is small or the schema lookup is
  inconclusive - don't guess at the JSON shape and import blind.
- Publish the imported items to the site's channel.

## Phase 4 - Wire the components

- For each card, note the resulting content key.
- In Experience Builder, drop one `prmportalContentCard` per card into the
  page's Columns layout, set `CMS Content` to the matching item, and set
  `cardType`/`cardHeight` consistently across the row (see
  `PRMPortal/main/default/lwc/prmportalContentCard/prmportalContentCard.js-meta.xml`
  for the current property set).
- For a hero/banner card, use `prmportalBanner` instead, same `contentKey`
  wiring pattern.
- Verify by loading the page (or asking the user to) - an empty card
  usually means the content type doesn't expose a `body` node (see Phase 2),
  not a component bug.

## Notes for future runs

- This file describes the *process*, not a fixed schema - the bulk-import
  JSON format, folder/collection mechanics, and even the component property
  names (`cardHeight`, `cardType`, etc.) are things to re-check against the
  live component files and live Salesforce docs each time, not copy from a
  frozen example, since both this project's components and Salesforce's CMS
  import format can change after this was written.
