---
name: vf-to-lwr-cms-page
description: >
  End-to-end pipeline for migrating a static, content-only Partner
  Portal Visualforce page into a live Enhanced LWR page built from Salesforce
  CMS content records plus the existing prmportal* CMS-aware LWC library -
  covering BOTH halves: (1) reviewing/authoring the CMS content type + records,
  and (2) actually assembling the LWR route+view page that wires those records
  into components. Reference implementation: PRM_Cyber_Resilience.page, live
  today at /cyber-resilience in the <SiteName>1 LWR site
  (renamed from THROWAWAY1 on 2026-07-28 - see §1). Trigger on: "migrate
  <VF page> to LWR using CMS", "create the CMS content and LWR page for
  <page>", "build <page> like Cyber Resilience", "review the CMS workspace for
  <page>", or a static VF page name paired with a request to turn it into an
  LWR + CMS page.
metadata:
  scope: static content-only VF pages
  for_dynamic_pages_use: skill4.0
  content_authoring_detail: cms-content-creator
---

# VF Static Page -> LWR Page + CMS Content Pipeline

Read this in full before touching the org or writing any file. This skill covers
more ground than `cms-content-creator` (which only automates the content-record
half): it also covers reviewing what's already live, and actually assembling the
LWR route+view page metadata that places components on the page. Every fact
below was pulled live from this project's org (alias `vscodeOrg`, the
`Staging Sandbox` build org) on 2026-07-24, not guessed or copied
from an older doc - **re-verify anything you rely on**, since CMS content and
the component library both change as more pages get built.

---

## 0. Scope - read this before doing anything

- **Static pages only.** A static page is markup/content-only: no Apex
  controller logic, no forms, no server data. A `PRM_Security` access check
  alone is fine - it becomes a route/visibility rule, not a reason to treat the
  page as dynamic.
- Confirm the target page's classification in
  `docs/_data/static-page-map.md` (165 candidates) before starting. If it's not
  listed there as `Static`, or it's listed `Dynamic`, this is the wrong skill -
  use `skill4.0` (or `skill2.0`) instead.
- If the page already has a structure/content plan written up, read its entry
  in `docs/_data/static-page-content-plan.md` first - it maps every visual
  section of that specific page to one of the components in §3 below, or flags
  it as a **"new component candidate"** (a shape nothing currently renders).
  Don't re-derive this mapping from scratch if it's already there.
- **Resolve flags before migrating** (from `static-page-map.md`):
  | Flag | Action |
  |---|---|
  | `RETIRE` | Do not migrate. Stop. |
  | `CONFIRM-SCOPE` | Page exists in the sandbox only as a `_DEL` rename; confirm with the user/client whether it's actually live in prod before migrating. |
  | `UNUSED?` | Verify the page is genuinely still reachable/used before dropping or migrating it. |
  | `3RD-PARTY-FORM` | The page embeds a Marketo (or similar) form. This skill does not cover form-embedding - flag it as a gap in your report rather than silently dropping the form. |
  | `TAG-MISMATCH` | Just a rationale note explaining why the page is classified Static despite an earlier tag disagreeing - safe to proceed. |
- **Reference/proof-of-concept:** `PRM_Cyber_Resilience.page` → live today as the
  `cyber-resilience` route in the `<SiteName>1` LWR site (`THROWAWAY` CMS
  channel, `PRM Portal Lightning` CMS workspace). Its three nav siblings
  (`PRM_Identity_Resilience`, `PRM_Unified_Data_Protection`, `PRM_Clumio`) follow
  the identical pattern and are good secondary references.
  `PRM_Partner_AlliancePartners` → `alliance-partners` route (built
  2026-07-24) is a second full reference, notable specifically for proving
  the Phase 4 REST content-creation recipe end-to-end (see Phase 4) and for
  `prmportalContentCard`'s third `iconLeft` variant.

---

## 1. Live org facts (re-verify - don't trust this table blindly after a while)

Query with `sf data query --target-org <alias> --query "<SOQL>"` (this project's
build-org alias at last check was `vscodeOrg`; confirm with `sf org list` first -
**do not assume an authenticated session exists**, ask the user to
`sf org login web` if none of the listed orgs look right).

| Fact | Value | How to re-check |
|---|---|---|
| CMS workspace | **"PRM Portal Lightning"** (one, `ManagedContentSpace`) | `SELECT Id, Name FROM ManagedContentSpace` |
| CMS channel | **"THROWAWAY"** (one, `ManagedContentChannel`, bound to this workspace) - unaffected by the site rename below, this is a separate object | `SELECT Id, Name FROM ManagedContentChannel` |
| LWR site alias | **`<SiteName>1`** (renamed from `THROWAWAY1` on 2026-07-28 by the client - do NOT confuse with the still-unchanged `THROWAWAY` CMS channel above) | `sf org list metadata --metadata-type DigitalExperienceConfig` (don't guess the name from local folders - see the rename gotcha below) |
| LWR site URL path prefix | **`<site-prefix>`** (was `throwaway`) - live pages are now under `/<site-prefix>/...`, not `/throwaway/...`. Existing deployed pages' own internal links (e.g. breadcrumb `homeUrl`/`link*Link` attributes hardcoded to `/throwaway/...`) were NOT retroactively fixed as of 2026-07-28 - check/update those per-page if you touch a page with a breadcrumb. | `<site><urlPathPrefix>` in `digitalExperienceConfigs/<SiteName>1.digitalExperienceConfig-meta.xml` |
| Underlying Network/CustomSite names (after the rename) | `Network` = "Partner Portal", `CustomSite` = "<SiteName>", `DigitalExperienceBundle` = "site/<SiteName>1", `DigitalExperienceConfig`/`ExperienceBundle` = "<SiteName>1" - four different metadata types, four subtly different name strings, all for the same site. Get them right per-type or deploys/retrieves fail. | `sf org list metadata --metadata-type <Network\|CustomSite\|DigitalExperienceBundle\|DigitalExperienceConfig>` |
| Content types in use (with live record counts) | As of 2026-07-28: `sfdc_cms__news` **101**, `PartnerResource` **41**, `sfdc_cms__image` **59** (custom type is §2) - up sharply from the 2026-07-24 figures (58/16/30) this row used to say, as more pages got built. Re-check every time, don't trust either number set. | The SOQL form in the old version of this row (`SELECT ContentTypeFullyQualifiedName, COUNT(Id) FROM ManagedContent GROUP BY ...`) **fails** with `INVALID_FIELD` - that column isn't queryable this way despite appearing in some Salesforce docs. Use Connect REST instead: `GET /connect/cms/items/search?contentSpaceOrFolderIds=<spaceId>&queryTerm=*&pageSize=250`, then tally `items[].contentType.developerName` client-side. |
| Site-wide CSS for CMS-authored rich text (the actual, live mechanism) | **`headMarkup` field on the `sfdc_cms__appPage/mainAppPage` content record** (one inline `<style>` block, applies to every page on the site) - NOT `PRM_CmsContentViewerStyles.css`, a static resource that looks purpose-built for this (its own header comment says exactly that) but is **not referenced anywhere** in the site's metadata as of 2026-07-28 (confirmed: `grep -rl CmsContentViewerStyles force-app/main/default/digitalExperiences/` → zero hits) - it's dead code, don't trust its existence as evidence any `.cv-body`-classed markup is actually styled. The real output wrapper class `lightning-formatted-rich-text` renders under is **`.slds-rich-text-editor__output`** (standard SLDS, not a custom class) - target that in `mainAppPage`'s `headMarkup`, the same place the existing `h1`/`ul`/`li`/`div` rules and the `.path-tab`/`.menu-tab` tab-chrome rules already live. Confirmed 2026-07-28: no rule styled `<a>` tags there at all, which is the real reason 45 published content records (out of 142 News/PartnerResource records audited) had plain unstyled links despite several *other* records looking correctly pink/bold/underlined - every correct-looking one had a manual per-record inline `style=` attribute, there was never a default. Fixed by adding a `.slds-rich-text-editor__output a {...}` rule to `mainAppPage`'s `headMarkup`, once, site-wide. **Going forward, new resourceLink content does NOT need a manual `style="color:#ef618a;font-weight:bold;text-decoration:underline;"` on every `<a>` anymore** - the global rule covers plain links by default; only add an inline style if a specific link genuinely needs to look different. | `force-app/main/default/digitalExperiences/site/<SiteName>1/sfdc_cms__appPage/mainAppPage/content.json` → `contentBody.headMarkup` (edit via Python `json.load`/`json.dump`, not string-splicing - it's one giant single-line JSON string value with embedded quotes/newlines) |
| Folder structure | **Not queryable via SOQL** (`SELECT ... FROM ManagedContentFolder` throws `INVALID_TYPE`) and **still not creatable via any API** (`POST /connect/cms/folders` → `NOT_FOUND`, confirmed 2026-07-24) - creating a brand-new folder is still manual/UI-only. **Corrected 2026-07-28: targeting an EXISTING folder at content-creation time DOES work**, contradicting what this row used to say - see the callout right after Phase 4's create-content recipe for the confirmed working method and its "folder must already have ≥1 item in it" caveat. | Manual/UI only for creating a new folder; see Phase 4 for targeting an existing one |
| `ManagedContent.ApiName` | Defaults to the same opaque value as `ContentKey` (e.g. `MC3NS76OEAF5AE5BQOY72EI7BQYI`) when nobody sets an explicit human-readable API name at creation time - true for **all 58** existing News records today. Set an explicit ApiName when authoring new content so it stays discoverable later; don't be surprised the old ones are opaque. | `SELECT Name, ApiName, ContentKey FROM ManagedContent` and compare |
| The LWR page itself is deployable metadata | Every route + view (i.e. every actual page, including `cyber-resilience`) exists as **retrievable/deployable source** under `force-app/main/default/digitalExperiences/site/<SiteName>1/` - see §5. This is the biggest lever for automating page creation instead of only clicking through Experience Builder. | Read the files directly, see §5 |

**If a deploy to `sfdc_cms__route`/`sfdc_cms__view` fails with "the site/\<name\> workspace
doesn't exist"** - this means your local folder name doesn't match the org's *current*
`DigitalExperienceBundle` name, not that anything is broken. This happened for real on
2026-07-28 when the client renamed the site (`THROWAWAY1` → `<SiteName>1`) mid-project
and every local file still said `THROWAWAY1`. Fix:
1. `sf org list metadata --metadata-type DigitalExperienceBundle` (and `DigitalExperienceConfig`,
   `Network`, `CustomSite`) to get the *actual current* names - don't assume the local folder name
   is still correct, especially on a long-running project.
2. Retrieve fresh via a manifest file, not the `--metadata` flag directly - a Network name with a
   space in it (e.g. "Partner Portal") breaks `sf`'s CLI argument parsing on Windows
   even when quoted every way tried; a `package.xml` manifest with `<members>Partner
   Portal</members>` works fine. Retrieve `Network`, `CustomSite`, `DigitalExperienceConfig`,
   `DigitalExperienceBundle` (member = `site/<name>`) together in one manifest.
3. Move/recreate any locally-authored-but-not-yet-deployed pages (built under the stale folder
   name) into the freshly retrieved correct folder before deploying.
4. The old stale folder (`force-app/main/default/digitalExperiences/site/THROWAWAY1/` as of
   2026-07-28) is orphaned once this happens - confirm with the user before deleting it, but don't
   keep reading/editing it as if it's live.

**All `prmportal*` LWC bundles and `PRMPortal_*`/`PRMPortalStatusUpdate*` Apex classes moved out of
`force-app` into their own SFDX package directory on 2026-07-28** - `PRMPortal/main/default/lwc/`
and `PRMPortal/main/default/classes/` respectively, registered as a second (non-default) entry in
`sfdx-project.json`'s `packageDirectories`. Reasoning: isolate "our" net-new build from the ~11.5k
pre-existing/unrelated org files still under `force-app`, for cleaner review and targeted deploys.
Nothing else moved - `managedContentTypes/PartnerResource.managedContentType-meta.xml` and the
`digitalExperiences/site/<SiteName>1/` route+view files (which reference LWC
components by API name, not file path, so this move doesn't affect them) both stay in `force-app`.
When authoring a NEW `prmportal*` component or `PRMPortal_*` class from here on, create it directly
under `PRMPortal/main/default/...`, not `force-app` - and when deploying, point `--source-dir` at
the `PRMPortal/...` path for those, `force-app/...` for everything else (route/view/CMS type/etc.).
Confirmed working: `sf project deploy start` recognizes files under `PRMPortal/main/default/classes`
and `.../lwc` as `ApexClass`/`LightningComponentBundle` correctly (verified via dry-run 2026-07-28) -
the folder names `classes`/`lwc` inside `main/default` are what the CLI keys off, the top-level
package directory name (`PRMPortal` vs `force-app`) doesn't matter for type detection.

---

## 2. Content types - which one to use

| Type | Fully-qualified name | Node names | Status | Use for |
|---|---|---|---|---|
| **News** | `sfdc_cms__news` | `title` (NAMEFIELD), `body` (RTE), `bannerImage` (IMG), `excerpt` (MTEXT) | Proven, 58 live records, default choice | Anything `prmportalContentCard` or `prmportalBanner`/`prmportalFooterBanner`/`prmportalTileContainer` renders - single title + body + optional icon/image |
| **PartnerResource** | `PartnerResource` (custom, `force-app/main/default/managedContentTypes/PartnerResource.managedContentType-meta.xml`) | `Name` (NAMEFIELD), `Heading` (TEXT), `leftContent` (RTE), `rightContent` (RTE) | **Actively used - 16 live records**, backing `prmportalPartnerResource`. (An earlier note in `cms-content-creator`'s SKILL.md calling this type "unused" is stale - it was written before `prmportalPartnerResource` existed. Trust the live record count over that file.) | Two-column resource/link blocks inside a `prmportalTabContainer` tab panel - the "resourceLink" gap called out repeatedly in `static-page-content-plan.md` §2 |
| **cms_image** | `sfdc_cms__image` | `source` (MEDIA, required), `thumbUrl` (URL), `title` (NAMEFIELD, required), `altText` (MTEXT) | Standard, 30 live records | Raw image/icon assets referenced from a News item's `bannerImage` field, or anywhere else you need a plain CMS-hosted image |
| **cms_document** | `sfdc_cms__document` | (standard) | Available, unused so far | PDFs/downloads if a page needs one as CMS-managed content rather than a static resource |

**Decision rule:** default to **News** for anything with a title+body+icon shape
(cards, banners, tiles). Use **PartnerResource** specifically for two-column
resource-link content inside tabs. Only define a new `ManagedContentType` if
neither fits - follow the exact schema shape in `PartnerResource.managedContentType-meta.xml`
(one `NAMEFIELD` node, `isRequired: true` on it - Salesforce rejects a deploy
missing that), deploy it, and confirm the deploy succeeded before authoring any
content against it.

---

## 3. The component library that consumes CMS content (current - verify against
the live `.js`/`.js-meta.xml` files before use, this list can grow)

All of these live under `PRMPortal/main/default/lwc/prmportal*` (moved out of
`force-app` into a dedicated `PRMPortal` package directory on 2026-07-28 - see
the note at the end of §1) and (except `prmportalResourceTitle`, which takes
plain typed props) wire to the same generic controller:
`PRMPortal_CmsContentController.getCmsContent(contentKey)` (now at
`PRMPortal/main/default/classes/PRMPortal_CmsContentController.cls`).

| Component | `contentKey`-driven? | Content type | Key `@api` props | Renders |
|---|---|---|---|---|
| `prmportalBanner` | Optional (image only) | News | `bannerH1`, `bannerH2`, `bannerColor`, `bannerHeight`, `showDescription`+`bannerDescription`, `buttonLabel`+`buttonLink`, `contentKey` | Hero banner; heading/subheading/CTA are typed directly in Experience Builder, only the picture comes from CMS |
| `prmportalContentCard` | Yes, required | News | `contentKey`, `cardHeight` (accepted but currently has no visual effect - the CSS binding for it is commented out in the component JS, pre-existing, not yet fixed), `cardType` (`box` = white shadow card, icon on top / `simple` = icon on its own line + divider below it, then title/body stacked underneath / `iconLeft` = icon and title/body side by side in a row, no divider, no box / `filled` = flat solid `#F2F2F9` background, no shadow/border, centered icon + non-bold purple `#844896` 28px title + narrower centered body (max-width 320px) - added 2026-07-26) | One card - icon (from a `banner`/`image`-named node) + title + body. `body` renders via `lightning-formatted-rich-text`, so a "bullet list of links" section (e.g. a partner-logo index) maps directly onto one card's `body` as `<ul><li><a href="...">` HTML - no new component needed for that shape. |
| `prmportalTileContainer` | Yes, required | News | `contentKey`, `background`, slot `contentRegion` | A titled/described full-width band (title/body pulled from content) wrapping arbitrary child components dropped into its `contentRegion` slot - used as the section wrapper around a row of `prmportalContentCard`s |
| `prmportalTabContainer` | No (layout shell only) | n/a | `background`, `title`, slot `contentRegion` | Tab layout wrapper; actual tab panel content (a `dxp_layout:tabs` structure with per-tab regions) is built inside its slot in Experience Builder/the page JSON, not by this component itself. **Standard tab-panel shape** (matches Cyber Resilience and, since 2026-07-26, Gartner): each tab region's content is one `dxp_layout:columns` row of two columns - a narrow (~4-wide) `prmportalResourceTitle` (title + description, typed props) on the left, a wide (~8-wide) `prmportalPartnerResource` (the actual link/blurb, `contentKey`-driven) on the right. Don't default to stuffing a single `prmportalContentCard` into a tab panel instead - use this two-component pairing unless the page genuinely has no per-tab title/description split. |
| `prmportalPartnerResource` | Yes, required | **PartnerResource** | `contentKey` | Two-column rich-text resource block, optional heading; reads `fields[]` by `apiName` (`heading`/`leftcontent`/`rightcontent`, case-insensitive) rather than the generic title/body convention. Since 2026-07-26, `leftContent`/`rightContent` self-correct any embedded `<img>` - see the RTE image callout below - so a decorative image can be embedded directly inside either RTE field, not just via a dedicated banner/image node. |
| `prmportalResourceTitle` | No | n/a | `title`, `description` (both typed directly, no CMS) | Plain section sub-header used to introduce a `prmportalPartnerResource` pair inside a tab panel |
| `prmportalFooterBanner` | Yes, required | News | `contentKey` | Closing CTA banner (title + body from content) |
| `prmportalBreadcrumb` | No (plain typed props, no CMS) | n/a | `homeUrl` (default `/`, this site's home route), `showLink1..4`+`link1..4Label`+`link1..4Link`, or a single `crumbs` JSON-array prop | **Per-page component, NOT automatic theme-layout chrome** (unlike the three below) - maps 1:1 from a VF page's `<c:PRM_Breadcrumb show_link_1="..." link_1_label="..." link_1_link="..." .../>` call. Must be placed explicitly on every migrated page that had one, right after the banner, with that page's own crumb labels/links - it will not appear on its own. Confirmed missing the project's mandatory `lwc:render-mode="light"`/`static renderMode = 'light'` convention until fixed 2026-07-24 (see note below) and had a stale default `homeUrl` pointing at the legacy VF `/PRM_PartnerDashboard` page - both fixed, but **spot-check any `prmportal*` component you reuse for this convention before trusting it's already compliant**; existing components in this repo are not 100% consistent - `prmportalPartnerResource`, `prmportalTileContainer`, and `prmportalFooterBanner` were ALSO found missing it and fixed 2026-07-28 (as of that date, confirmed compliant: Banner, Breadcrumb, CampaignHub, FilterableResourceGrid, PartnerResource, TabContainer, ThemeLayout, TileContainer, FooterBanner; confirmed still NOT light-mode: ContentCard, DataTable, most page-level feature components - check before assuming). Note this convention is about correctness/consistency with project standards, not solely about CSS reach - in practice the site's real global stylesheet (see §1's `headMarkup`/`.slds-rich-text-editor__output` row) reached `prmportalContentCard`'s rich text even before any light-mode fix, so don't assume a missing light-mode declaration is why a global style isn't landing - check the actual rendered class name and where the site's real CSS lives first. |
| `prmportalSiteHeader`, `prmportalSiteFooter`, `prmportalThemeLayout` | No | n/a | - | Shared chrome - never re-implement inline, these are already the theme layout |

**Resolving `prmportalBanner`'s color + image from a VF `banner_type`.**
VF pages call `<c:PRM_Banner banner_type="bannerStandard <Theme>" .../>` with a
theme name (`Teal`, `Purple`, `Blue`, `Yellow`, ...) - **don't guess a hex
color from the theme name.** These are literal CSS class names in
`force-app/main/default/staticresources/PRM_Stylesheet_Banner.css`, and the
"color" is usually a neutral background-color plus a background *image*
layered on top, not a solid theme color at all - e.g. `.bannerWrap
.bannerStandard.Teal` resolves to `background-color: #f2f2f9` (the same
neutral lavender-gray used elsewhere in this design system) with
`master-chaos.jpg` as the background image (confirmed 2026-07-24, wrongly
guessed as a literal teal hex on the first pass of the Alliance Partners
build). Before setting `bannerColor`/`contentKey`: grep that stylesheet for
`.bannerWrap.bannerStandard.<Theme>` to get the real background-color, then
check whether the referenced image filename (minus extension) already exists
as a CMS `sfdc_cms__image` record - `SELECT Id, Name, ContentKey FROM
ManagedContent WHERE Name = '<filename-without-extension>'` - before assuming
it needs a fresh upload (many of these background images are already in CMS
under their original filename).

**Embedding an image directly inside a rich-text (RTE) field, not a dedicated
banner/image node.** Some content shapes (e.g. `PartnerResource`'s
`leftContent`/`rightContent`) have no dedicated image field - if the VF
source has a decorative image alongside a link list rather than a real
title+icon, the only place to put it is a raw `<img>` inside the RTE HTML
itself. **Two URL formats exist and only one works publicly:**
- `POST /connect/cms/contents` (Phase 4 image upload) returns a
  `contentBody.'sfdc_cms:media'.url` like
  `/cms/media/{key}?version=1.1&fileHash=...&fileName=...` - this is the
  **authoring-time** path. Hardcoding it into an `<img src>` renders fine in
  some contexts but **silently fails on the live published site** (confirmed
  2026-07-26 on the FedRAMP page's Resources block).
- The real public delivery path is `/cms/delivery/media/{key}?version=1.1
  &channelId={channelId}` - fetch it via `GET
  /services/data/v67.0/connect/cms/delivery/channels/{channelId}/contents/
  {contentKeyOrId}` (same channel id as §1) and read
  `contentBody.'sfdc_cms:media'.url` from *that* response, not the creation
  response.
- **Corrected 2026-07-28 - an update path DOES exist, just not where earlier
  passes of this file looked.** `PATCH /connect/cms/contents/{contentKeyOrId}`
  is genuinely `METHOD_NOT_ALLOWED` (that part was right), but
  **`PUT /connect/cms/contents/variants/{variantId}` updates the content in
  place** - verified end-to-end 2026-07-28 (PRM_Pricebooks restyle: 5 records
  updated and republished, no replacement items created). Get `variantId`
  from any `GET /connect/cms/contents/{contentKeyOrId}` response's
  `managedContentVariantId` field. Request body:
  ```json
  {
    "title": "...",
    "urlName": "...",
    "contentBody": { "...same shape as create (Phase 4 step 3), full replacement not a merge..." }
  }
  ```
  **Required top-level fields are `title` and `urlName`** - omitting either
  fails with `REQUIRED_FIELD_MISSING`/a confusing `'name' is required`
  message (there is no literal `name` field; that error text is misleading -
  it means "title is missing"). Do **not** put `name` anywhere in the body -
  `contentBody.Name` (capital N, for `PartnerResource`) is fine since it's
  declared by the type, but a bare `name` key anywhere is rejected with
  `INVALID_FIELD`/`additionalProperties: false`. `contentBody` is a **full
  replacement**, not a merge - resend every field the type declares (e.g. both
  `leftContent` and `rightContent` for `PartnerResource`, even if only one
  changed) or the omitted ones revert to blank. A successful `PUT` returns
  `200` with `"status": "Revised"` - **this does not go live until you publish
  it again** (`POST /connect/cms/contents/publish` with the same
  `managedContentId` as always, per step 5 above) - the edit sits as an
  unpublished revision on top of the still-live published version until then.
  This makes content mistakes fixable in place going forward - prefer this
  over creating a replacement item and orphaning the old one.
- **Found 2026-07-28: any literal `&` you submit in `contentBody` (create OR
  update) gets double-escaped** - confirmed on both `POST /connect/cms/contents`
  and `PUT /connect/cms/contents/variants/{id}`. Submitting `Backup & Recovery`
  stores as `Backup &amp;amp; Recovery` (renders as literal text `&amp;
  Recovery` in a browser, not `& Recovery`) - even pre-escaping it yourself as
  `&amp;` doesn't help, it becomes `&amp;amp;` just the same. This also
  explains a related, sneakier symptom: a plain `@` in a `mailto:` link or
  anywhere in body text comes back as `&amp;#64;` even though you never typed
  an `&` at all - the platform's own `@`→`&#64;` anti-harvesting substitution
  runs, then the SAME blanket `&`-escaping pass re-escapes its own output.
  There's no way found to submit a correctly-encoded `&`/`&amp;`/`&#NN;`
  through this API - don't keep trying variations, it's a platform pipeline
  bug, not a payload-shape problem. **Workaround: avoid the character
  entirely.** Reword `&` as `and` in visible text; for a `mailto:` (or any
  other URL needing an `@`), percent-encode it (`mailto:name%40domain.com`)
  and reword the visible link text to not literally show the `@` either (e.g.
  `name (at) domain.com`) - percent-encoding survives cleanly since it never
  produces a literal `&` or `@` character in the submitted string. Confirmed
  clean via this exact recipe on the `PRM_Pricebooks` migration. If you find
  mangled `&amp;amp;`/`&amp;#64;` text on any already-published page, that's
  this bug, not a one-off typo - worth grepping other already-built pages'
  content for the same pattern rather than assuming it's isolated.
- **Better fix, done 2026-07-26:** `prmportalPartnerResource` now
  self-resolves any `<img src>` found in its rich text at render time - it
  extracts the CMS `ContentKey` (`MC[A-Z0-9]{10,}`) out of the src, calls
  `getCmsContent(contentKey)` (the same Apex method every other component
  uses) to get the real delivery URL, and swaps it in before rendering. This
  means a wrong/stale URL baked into rich text self-corrects rather than
  needing a content-item replacement - prefer relying on this over hand-
  verifying the delivery URL format each time. If you build or touch another
  RTE-consuming component, consider porting the same pattern rather than
  hand-writing `<img src>` values from the creation response.

**The generic content-model contract** (for every component above that calls
`getCmsContent` and does NOT special-case `fields[]`, i.e. all except
`prmportalPartnerResource`): see
`PRMPortal/main/default/classes/PRMPortal_CmsContentController.cls` -
`content.title` comes from the type's name/title field; `content.bannerImageUrl`
from the first field whose node name contains `banner` or `image`
(case-insensitive, handles both image-reference fields and raw
`sfdc_cms__image` assets); `content.body` from a field named exactly `body`;
everything else lands in `content.fields[]` as generic `{apiName, value}` pairs
- which is exactly what `prmportalPartnerResource` reads instead of relying on
the `body` convention, since `PartnerResource` has no `body` node.

If a page's section doesn't match any row above, it's a **new component
candidate** - check `docs/_data/static-page-content-plan.md §2` first (it
catalogues ~15 recurring gaps found across the 165-page sweep: filterable
resource-card grid, data table, blog article template, accordion/FAQ,
testimonial block, etc.) in case the shape is already scoped, then flag it in
your report rather than force-fitting an existing component or inventing a new
one unasked.

---

## 4. Pipeline

### Phase 0 - Classify and resolve flags
Per §0. Stop here if the page isn't in scope for this skill.

### Phase 1 - Discover the page's sections
- Read the VF source at `force-app/main/default/pages/<PageName>.page` and/or
  the live rendered page (ask the user for an authenticated URL/DOM paste if
  you can't reach it directly - don't attempt to log in on the user's behalf).
- If `docs/_data/static-page-content-plan.md` already has this page's entry,
  use its section-by-section component mapping instead of re-deriving it.
- Produce one row per visual section: `{ section title, component (from §3) or
  "new component candidate", card/tile count, source copy }`. For anything
  more than a handful of items, confirm the count with the user before
  proceeding - errors are cheaper to fix at 3 items than at 15.
- **If the page is a hub/index that links to sibling sub-pages not yet
  migrated** (e.g. `PRM_Partner_AlliancePartners` linking to
  `PRM_Partner_AlliancePartners_AWS`/`_HPE`/etc.): don't invent arbitrary
  URLs, but a predictable route slug following this project's own established
  convention (kebab-case matching the page subject, same as
  `cyber-resilience`/`identity-resilience`) is reasonable to use - it's
  mirroring an existing pattern, not guessing. Flag these explicitly in the
  Phase 8 report as placeholder links that will 404 until each sibling is
  actually migrated; don't silently ship them as if finished.
- **If the VF page has a `<c:PRM_Breadcrumb .../>` call** (almost all
  `Gated` pages do, right after the banner): map it directly onto
  `prmportalBreadcrumb` per §3's row - `show_link_N`/`link_N_label`/
  `link_N_link` become `showLinkN`/`linkNLabel`/`linkNLink`. The intermediate
  crumb (e.g. "For Sales" pointing at `PRM_Sales_Overview`) is itself
  frequently a not-yet-migrated page - apply the same placeholder-slug policy
  as the hub-link bullet above rather than guessing or skipping the link, and
  flag it the same way in Phase 8. The final crumb is usually the current
  page linking to itself (matches the VF source's own pattern) - keep that
  self-link rather than treating it as a mistake to fix.

### Phase 2 - Confirm the content type per section
Apply the decision rule in §2. If a genuinely new type is needed, build/deploy
the `ManagedContentType` metadata first and confirm the deploy succeeded before
authoring any content against it (authoring against a type that doesn't exist
in the org yet fails at import time, not at file-write time).

### Phase 3 - Review what already exists before authoring anything new
- Query existing content by type/name to check for reusable items (same
  messaging often repeats across nav-sibling pages - e.g. Cyber
  Resilience/Identity Resilience/Clumio share several card titles):
  ```
  SELECT Id, Name, ContentKey, ApiName, ContentTypeFullyQualifiedName
  FROM ManagedContent
  WHERE ContentTypeFullyQualifiedName = 'sfdc_cms__news'
  ORDER BY Name
  ```
- Cross-check against `docs/_data/static-page-content-plan.md` to see if this
  page's copy was already catalogued (headings/titles only there - pull full
  body copy from the VF source when actually authoring).
- Reuse an existing `ContentKey` outright instead of duplicating a record with
  identical content.
- For folder organization, remember §1: SOQL can't show you folders - open the
  Digital Experiences UI (or ask the user to) to see/confirm the per-page CMS
  folder, and create one named for the page if it doesn't exist yet.
- **A VF page's `banner_type="bannerStandard <Theme>"` needs its color/image
  resolved from the actual stylesheet, not guessed from the theme name** -
  see the callout under §3's component table. Same idea applies to any other
  named legacy CSS theme/variant referenced by attribute rather than literal
  value - check the stylesheet before typing in a plausible-sounding value.
- **Before reusing any existing `prmportal*` component, spot-check it against
  this project's mandatory conventions** (`docs`/CLAUDE.md: `lwc:render-mode=
  "light"` on the root template + `static renderMode = 'light'` in the JS,
  required for global PRM stylesheets to apply under LWR's Shadow DOM).
  Existing components in this repo are not all compliant yet -
  `prmportalBreadcrumb` was missing both until fixed 2026-07-24. Don't assume
  "it already exists and is exposed" means "it's already correct" - a quick
  grep of the component's `.html`/`.js` for these two lines is cheap
  insurance before wiring it into a new page.

### Phase 4 - Author the content records

**Scripted creation works - via the raw Connect REST API, not Apex.** An
earlier version of this file concluded there was "no working scripted create
path" - that was wrong, or at least incomplete: only the Apex `ConnectApi`
namespace was tried. The plain REST endpoints work fine and were used to
create and publish 5 News items + 4 Images end-to-end for the
`PRM_Partner_AlliancePartners` migration (2026-07-24) with zero manual UI
steps for content authoring. **Use this path by default; fall back to bulk
import or manual creation only if REST access isn't available.**

**Still confirmed as NOT possible - don't re-attempt these:**
- `ManagedContent` is not createable/updateable/deletable via standard
  DML/REST sobjects (`sf sobject describe` shows `createable`/`updateable`/
  `deletable` all `false`) - no `sf data create record`, no `sf data delete
  record`, no `DELETE .../sobjects/ManagedContent/{id}`
  (`INSUFFICIENT_ACCESS_OR_READONLY`).
- `ConnectApi.ManagedContent.createManagedContentVersion(...)` (Apex) throws
  `ConnectApi.NotFoundException` against any Enhanced space regardless of
  input - it targets the older non-Enhanced content-space model. Don't use it.
- **No folder-create endpoint exists** (`POST /connect/cms/folders` →
  `NOT_FOUND`) and **no folder-move endpoint exists either** - folder
  placement is manual/UI-only either way, see the folder-structure row in §1.
- **Corrected 2026-07-28: delete and update DO exist, just not on the
  endpoint this bullet used to name.** `/connect/cms/contents/{contentKeyOrId}`
  (singular, keyed by `ContentKey`) really is `GET`-only - `DELETE`/`PATCH`
  both `METHOD_NOT_ALLOWED` there, confirmed 2026-07-26, that part still
  holds. But `/connect/cms/contents/variants/{variantId}` (keyed by
  `managedContentVariantId`, not `ContentKey`) supports `DELETE` (returns
  `204`, verified 2026-07-28 deleting 12 unused Partner_Newsletters-page
  items - confirmed gone via follow-up `GET` → `404`) **and** `PUT` for
  in-place updates (see the update-path callout a few bullets up in this same
  §4). If content needs deleting or fixing, use the variant endpoint - it was
  wrongly believed API-less in earlier passes of this file because only the
  singular content endpoint was ever tried.
- **Corrected 2026-07-28:** an item created via REST does NOT have to land in
  the space's root folder - pass an existing folder's id (not just the space
  id) as `contentSpaceOrFolderId` and it's created there directly. See the
  path-to-folder-id recipe under Phase 4 step 1. Manual/UI filing is only
  still required for content already sitting in the wrong place, or when the
  target folder doesn't exist yet (folder creation itself is still
  API-less - see §1). A field mistake (wrong value, test record) is now fixable in
  place via the variant `PUT`/`DELETE` above rather than needing a
  replacement item - only reach for "create a replacement and orphan the
  old one" if you genuinely can't find the record's `variantId` for some
  reason. **Still don't create throwaway/test records to "check the endpoint
  works"** - validate the payload shape by reasoning it through first; test
  records are real published data now, and while they're deletable, deleting
  them still leaves a churn trail (create+delete audit entries, consumed
  ContentKeys) that's better avoided than cleaned up.
- The **Salesforce DX MCP server has no generic REST-call or
  execute-anonymous-Apex tool** (as of 2026-07-24 its Salesforce tool set is
  `run_soql_query`, `deploy_metadata`, `retrieve_metadata`, `run_apex_test`,
  `run_agent_test`, `get_username`, `list_all_orgs`, plus LWC/mobile doc
  helpers). It's genuinely useful for the query and deploy steps in this
  pipeline (prefer it over raw `sf` CLI calls where it fits) but cannot
  create or publish CMS content - that has to go through direct REST calls.

**The working recipe** (verified end-to-end 2026-07-24, org alias `vscodeOrg`,
API v67.0 - re-verify the version number, not the shape, if it's been a while):

1. **Get the space ID once per org:** `SELECT Id, Name FROM
   ManagedContentSpace` (or `GET /connect/cms/spaces/{id}` for
   `rootFolderId` too).
   **To land new content directly in a named subfolder (e.g. "Sales/Quick
   Links/Pricing Incentives") instead of the workspace root** - confirmed
   working 2026-07-28, corrects the earlier "no way to target a sub-folder at
   creation" claim - pass that **folder's** id as `contentSpaceOrFolderId` in
   step 3/4 below instead of the space id; the field genuinely accepts either.
   There's still no "get folder by path" endpoint, so resolve the id by
   walking existing content instead:
   1. `GET /connect/cms/items/search?contentSpaceOrFolderIds=<spaceId>&queryTerm=*&pageSize=250`
      - lists every content item in the space with its `folder.id`.
   2. Collect the distinct `folder.id` values, then `GET
      /connect/cms/folders/{id}` for each to get its `name` and
      `folderHierarchy` (the full parent chain up to the root).
   3. Reconstruct each folder's full path from that hierarchy and match
      against the path you want (e.g. `Sales/Quick Links/Pricing Incentives`).
   **Caveat: this only finds folders that already contain at least one
   content item.** A folder a human just created in the CMS Workspaces UI but
   hasn't filed anything into yet won't appear in `items/search` results at
   all and its id can't be discovered this way - ask the user for the id (or
   have them file one throwaway item into it first) if you need to target a
   still-empty folder.
2. **Get short-lived auth without ever printing the token to output/
   transcript** - capture it into a shell variable in the same command block
   that uses it, never as a standalone command whose stdout you'd see:
   ```powershell
   $auth = sf org auth show-access-token --target-org <alias> -p --json | ConvertFrom-Json
   $token = $auth.result.accessToken
   $disp = sf org display --target-org <alias> --json | ConvertFrom-Json
   $instanceUrl = $disp.result.instanceUrl
   ```
   `sf org display --json` alone now **redacts** `accessToken` - you need the
   separate `show-access-token` subcommand for the real value, and `org
   display` for `instanceUrl` (which `show-access-token`'s result doesn't
   have). `sf api request rest` (a beta CLI command) also works and handles
   auth for you on simple GET/POST, but has a body-parsing quirk on DELETE
   that isn't worth fighting - use direct `Invoke-RestMethod`/`curl` with the
   captured token for anything beyond simple GET/POST (and DELETE doesn't
   work against this object anyway, see above).
3. **Text content (News, PartnerResource, any non-binary type) - plain JSON
   POST:** `POST {instanceUrl}/services/data/v67.0/connect/cms/contents`
   ```json
   {
     "contentSpaceOrFolderId": "<space or folder id from step 1>",
     "title": "...",
     "contentType": "sfdc_cms__news",
     "urlName": "kebab-case-unique-per-org",
     "contentBody": {
       "body": "<p>...</p>",
       "excerpt": "",
       "bannerImage": { "source": { "type": "imageReference", "ref": { "contentKey": "<already-uploaded image's ContentKey>" } } }
     }
   }
   ```
   Omit `bannerImage` if there's no icon. The response includes `contentKey`
   (`MC...`) and `managedContentId` (`20Y...` sobject Id) - **save both**: the
   former goes in view `contentKey` attributes (Phase 5), the latter is
   needed to publish (step 5 below).
4. **Image/binary content - multipart/form-data, not JSON:** same URL as
   step 3, two parts:
   - part `json` (`Content-Type: application/json`): same shape as step 3 but
     `"contentType": "sfdc_cms__image"` and `"contentBody":
     {"sfdc_cms:media": {"source": {"type": "file", "mimeType":
     "image/png"}}}`. **`contentBody` is required even for a binary upload**
     (omitting it throws `REQUIRED_FIELD_MISSING`) - the media source
     descriptor still has to be present; the actual bytes come from the
     second part.
   - part `contentData` (this exact name - not `fileData`/`resource`/
     `entity`, those are other Connect API upload conventions):
     `Content-Disposition: form-data; name="contentData";
     filename="X.png"` + its own `Content-Type: image/png`, body = raw file
     bytes.
   - Windows PowerShell 5.1 has no native multipart helper - build the
     boundary/parts as raw bytes by hand
     (`[System.Text.Encoding]::UTF8.GetBytes` for the text parts,
     concatenated around the raw file bytes read via
     `[System.IO.File]::ReadAllBytes`) and POST with `Invoke-RestMethod
     -ContentType "multipart/form-data; boundary=$boundary" -Body $bytes`.
5. **Publish:** `POST {instanceUrl}/services/data/v67.0/connect/cms/contents/publish`
   ```json
   { "contentIds": ["20Y...", "20Y...", ...], "description": "..." }
   ```
   **`contentIds` must be the `managedContentId` (18-char `20Y...` sobject
   Id), NOT the `ContentKey` (`MC...`)** - passing ContentKeys fails with
   `INVALID_API_INPUT: Specify managed content IDs or variant IDs.` If you
   only kept ContentKeys, recover the Ids with `SELECT Id, ContentKey FROM
   ManagedContent WHERE ContentKey IN (...)`. Unpublished (Draft) content
   renders as a **visible in-canvas error in Experience Builder** on every
   bound component - `Content key "..." was not found on the "THROWAWAY" CMS
   channel.` - which means "not published yet," not "wrong key" or "broken
   component." Publish and refresh before debugging further down that path.
- Set an explicit, readable `urlName` on new content (feeds `ApiName` per
  §1's note) so it stays discoverable later.

**Fallback paths, if REST access genuinely isn't available or the user
specifically wants a reviewable artifact instead of live API calls:**
1. **Bulk import** (many items) - build a ZIP in the enhanced-workspace CMS
   import JSON format and upload via Content Management → Import. Fetch the
   current, live schema from Salesforce's docs before generating it (search
   `cms_import_content_json_enhanced`) - official docs were internally
   inconsistent on the exact `_media` folder layout as of 2026-07, so verify
   with a small test batch before trusting one source. Given the REST recipe
   above works and is simpler for anything under ~20 items, prefer REST
   unless the user specifically wants a bulk-import artifact.
   `cms-content-creator`'s SKILL.md has more mechanical detail on this step.
2. **Manual creation** - fine for a handful of items, in CMS Workspaces UI.
- **Folder creation is still manual** (no API path exists for that, per §1) -
  if the target folder doesn't exist yet, tell the user explicitly and either
  wait for them to create it or land content at the workspace root for now.
  **But if the folder already exists** (even from a different page's content
  sitting in it), resolve its id via the Phase 4 step 1 recipe and pass it
  as `contentSpaceOrFolderId` at creation time - content lands there directly,
  no move needed afterward. Fold the requested nested folders ("Partner
  Ecosystem & Collaboration Model" → the page-specific subfolder) into that
  same resolved id.

### Phase 5 - Build the LWR route + view (the part `cms-content-creator` doesn't cover)

Two paths - pick based on your tool access:

**Path A - Experience Builder (always works, no special access needed):**
1. In the LWR site, create a new page (Experience Builder → Pages → New Page),
   set its URL to match the VF page's intended slug (mirror the reachability
   rule / any legacy `.aspx` redirect mapping if one exists).
2. Drop `prmportalBanner` at the top, then one `prmportalTileContainer` (or
   direct `prmportalContentCard` row via a Columns layout) per content
   section, then `prmportalTabContainer` for any tabbed resource section, then
   `prmportalFooterBanner` for the closing CTA - following the section map
   from Phase 1.
3. For each component's `contentKey` property, use the native **CMS Content**
   picker (it's typed `ContentReference` in the `.js-meta.xml`, so Experience
   Builder shows a visual content picker, not a text field for typing a raw
   key) and select the record authored/reused in Phase 3/4.
4. Publish the site (required - see Phase 7).

**Path B - deployable metadata (faster for an agent with source/deploy access,
higher care required since this format is reverse-engineered from this org's
retrieved metadata, not an officially documented schema - verify against a
sibling page and, if anything looks off, against Salesforce's own
`ExperienceBundle`/CMS metadata docs before trusting it blind):**

Every route + view already on the site is deployable source at:
```
force-app/main/default/digitalExperiences/site/<SiteName>1/
  sfdc_cms__route/<RouteApiName>/
    content.json   # { type, title, contentBody: { activeViewId, pageAccess, routeType, urlPrefix }, urlName }
    _meta.json     # { apiName, type: "sfdc_cms__route", path: "routes" }
  sfdc_cms__view/<ViewApiName>/
    content.json   # { type, title, contentBody: { component: <full component tree>, dataProviders, themeLayoutType, viewType }, urlName }
    _meta.json     # { apiName, type: "sfdc_cms__view", path: "views" }
```
`Cyber_Resilience__c` (route) / `Cyber_Resilience` (view) is the full worked
example - read both `content.json` files in full before attempting this path.
Key things the Cyber Resilience view's `content.json` shows:
- The page body is a `community_layout:sldsFlexibleLayout` tree of nested
  `community_layout:section` → region → component nodes; each `prmportal*`
  component instance is a `{ "definition": "c:<componentName>", "attributes":
  {...same names as the .js-meta.xml properties...}, "id": <any unique UUID> }`
  node, with its CMS binding as an `attributes.contentKey` string set to the
  target record's `ContentKey` (e.g. `"MCQIDJVXGSLFDFXK5VOEFUCDICWU"`) -
  exactly the same value you'd get from the Phase 3/4 SOQL query.
- `dxp_layout:columns` nodes define the 3-up/N-up grids the content cards sit
  in - each column is a `region` with its own `children`.
- `dxp_layout:tabs` nodes (inside a `prmportalTabContainer`'s `contentRegion`
  slot) hold one `region` per tab (`name: "tab1"/"tab2"/...`, `title` = the
  visible tab label), each carrying its own `tabsetConfig` JSON
  (`{UUID, activeTab, useOverflowMenu, tabs:[{UUID, tabName, tabKey, locked,
  allowGuestUser}, ...]}`) and `customCssClasses: "path-tab"` for the chevron
  tab-nav styling. **Standard tab-panel content is one `dxp_layout:columns`
  row per tab** - narrow `prmportalResourceTitle` (title+description) left,
  wide `prmportalPartnerResource` (contentKey-driven link/blurb) right - per
  §3's row; don't default to a single `prmportalContentCard` per tab instead.
- `themeLayoutType` is an opaque internal identifier (not this org's
  `<site-prefix>` themeLayout's own `ContentKey`) - **copy it verbatim from an
  existing sibling view's `content.json`** rather than hand-constructing it.
- To scaffold a new page this way: copy an existing sibling view+route pair
  (e.g. `Identity_Resilience`/`Identity_Resilience__c` - structurally close to
  most `Gated` nav-listed pages), rename both folders and every `apiName`/
  `urlName`/`urlPrefix`/`routeType`/`activeViewId`/`viewType` value
  consistently, generate fresh UUIDs for every node `id` (don't reuse the
  source page's - component/region ids must be unique per page - **and note
  the id format is validated as either a real UUID or a 28-char uppercase
  alphanumeric: `^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[A-Z0-9]{28})$`.
  If you hand-roll short mnemonic ids for readability (e.g. prefixing every id
  in a page with a memorable string), every character outside that id must
  still be valid lowercase hex - a prefix like `g1g1...` deploys-fails since
  `g` isn't a hex digit, while `a1a1...`/`fafa...`/`facade...` etc. pass purely
  by accident of using only a-f. Confirmed 2026-07-26 building the batch-3
  pages. Cheapest fix: script id generation (increment a counter, hex-encode
  it) rather than hand-typing a prefix.**), replace every
  `contentKey` with the new page's content keys, and rebuild the
  `dxp_layout:columns`/`dxp_layout:tabs` trees to match this page's actual
  section/card count from Phase 1.
- **Content must exist before the view can deploy.** Every `contentKey`
  attribute (on `prmportalBanner`/`TileContainer`/`ContentCard`/etc.) is typed
  `ContentReference`, and Salesforce **validates it at metadata deploy time,
  not just at runtime** - a placeholder string (`"TODO_..."`, made-up key)
  fails the deploy itself with `The attribute value for the component
  c:prmportal... is invalid. Error: attribute [contentKey]: Attribute value
  is invalid` (confirmed 2026-07-24). An empty string `""` is valid (e.g. a
  banner with no image), but any non-real, non-empty value is not. Sequence
  Phase 4 fully (including publish) before attempting this deploy, or expect
  it to fail and need a second pass once real keys exist.
- **Validate the component tree's structure before deploying, not just its
  JSON syntax** - valid JSON can still be structurally wrong in a way that's
  easy to introduce when hand-copying a multi-row layout (e.g. accidentally
  wrapping a second row's `dxp_layout:columns` component inside an extra
  spurious `"type": "region"` layer instead of making it a direct sibling of
  the first row - this happened during the Alliance Partners build and
  parsed fine as JSON while being broken for Experience Builder). A quick
  sanity check: parse the file and count `definition` occurrences by value
  (e.g. via `node -e "..."` walking the tree) and confirm the count matches
  what you intended (N cards, N columns rows, 1 banner, etc.) before
  deploying.
- Deploy with the Salesforce DX MCP server's `deploy_metadata` tool if
  available (cleaner than raw `sf` CLI output for this), otherwise `sf
  project deploy start --source-dir
  "force-app/main/default/digitalExperiences/site/<SiteName>1/sfdc_cms__route/<New>__c"
  "force-app/main/default/digitalExperiences/site/<SiteName>1/sfdc_cms__view/<New>"`
  (adjust paths/casing to match what you created). A `--dry-run`/`checkOnly`
  pass first is cheap insurance against the two failure modes above.
- **This path bypasses Experience Builder's own design-time validation**
  (e.g. it won't warn you about a malformed `sectionConfig` JSON string the
  way the UI would) - after deploying, open the page live (or ask the user
  to) and visually confirm it renders before calling this phase done. If a
  component shows "Content key ... was not found on the THROWAWAY CMS
  channel" in the EB canvas, that's unpublished content (see Phase 4 step 5),
  not a structure problem. If a component renders blank/broken instead, it's
  usually a JSON structure error in the component tree.

### Phase 6 - Nav registration (separate step, flag rather than silently skip)
Adding a route doesn't add it to the header nav. That's driven by
`prmportalSiteHeader`/`prmportalNavConfig.js`
(`docs/_data/static-page-content-plan.md §3` has the current nav-path index).
If the page belongs in header nav, say so explicitly in your report as a
follow-up rather than either guessing at the nav config or silently leaving
the page unreachable from nav.

### Phase 7 - Publish (required, not optional)
Per `docs/solution-architecture.md §5` / `docs/kb/02-templates-and-publishing.md`:
LWR components and content are **frozen at publish** - preview is not
production. Every new/changed route, view, or content item needs an explicit
publish before it's live for real users. Say so in your report even if you
can't trigger the publish yourself.

### Phase 8 - Verify and report
- Load the live URL (or ask the user to) and compare against the Phase 1
  section map - every card/tile/tab should show real content, not an empty
  shell (an empty card almost always means the content type doesn't expose a
  `body`-named node for the generic controller path, or the content wasn't
  published - see §3/§4).
- Report in this shape:
  ```text
  Migration: <VF page> -> <LWR route/urlName>
  Content type(s) used: <News / PartnerResource / new type, with rationale>
  Content records: <created N, reused M - list reused ContentKeys>
  Page build path: <Experience Builder manual | deployable metadata (files touched)>
  Components used: <list, with any "new component candidate" gaps flagged>
  Nav registration: <done / flagged as follow-up>
  Publish status: <published / flagged as required follow-up>
  Open questions: <e.g. unresolved static-page-map.md flag, 3rd-party form gap>
  ```

---

## 5. Notes for future runs
- **CMS content creation is scriptable - use the Phase 4 REST recipe by
  default.** An earlier version of this file said otherwise based on only
  testing the Apex `ConnectApi` namespace; the raw Connect REST API
  (`POST /connect/cms/contents`, multipart for images,
  `POST /connect/cms/contents/publish`) works and was proven end-to-end on
  2026-07-24. Don't re-conclude "no scripted path" without first trying the
  exact recipe in Phase 4 - content create, update, and delete are all
  scriptable via REST (see Phase 4's variant-endpoint callout, corrected
  2026-07-28), and creation-time folder targeting works too (pass an existing
  folder's id, not just the space id - see Phase 4 step 1's recipe, also
  corrected 2026-07-28); only folder *creation* and moving *already-created*
  content into a different folder afterward remain genuinely API-less -
  confirmed again 2026-07-28 by testing `contentSpaceOrFolderId`/`folderId`/
  `folder` as PUT fields on both the variant and singular content endpoints,
  all rejected.
- This file describes the *process* and *the facts as last verified*, not a
  frozen schema - re-query the org for content-type/record counts, re-read the
  live `.js`/`.js-meta.xml` files for the current component property set, and
  re-check `static-page-map.md`/`static-page-content-plan.md` for newly
  resolved flags each time, rather than trusting a stale copy of any of this.
- If `cms-content-creator`'s SKILL.md and this file disagree on anything
  content-authoring related, prefer what you verify live in the org - that
  file was written before `prmportalPartnerResource`/`prmportalFooterBanner`/
  `prmportalResourceTitle` existed and its claim that `PartnerResource` is
  unused is now stale (see §2).
- The deployable-metadata path (§5 Phase 5 Path B) is powerful but
  undocumented by Salesforce as a hand-authoring target - it was
  reverse-engineered from what this org's own retrieved source looks like.
  Treat any structural assumption there as something to verify against a
  freshly retrieved sibling page, not as a guaranteed-stable API.
- **The LWR site itself can get renamed mid-project by the client** - it
  happened on 2026-07-28 (`THROWAWAY1` → `<SiteName>1`, see §1's
  rename callout). If a deploy that used to work suddenly fails with "the
  site/\<name\> workspace doesn't exist," check `sf org list metadata
  --metadata-type DigitalExperienceBundle` before assuming anything else is
  wrong - don't trust the local folder name as ground truth on a long-running
  project.
