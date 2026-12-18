---
title: <Cloud name> - objects and fields
cloud: <cloud-id>
last-reviewed: YYYY-MM-DD
---

# <Cloud name>: objects and fields

Anchors only. Do not copy full field lists; enumerate them from the org (see the end).

## Anchor objects
| Object (API name) | Purpose | Key relationships | Verify |
|---|---|---|---|
| <Object> | <purpose> | <lookups / master-detail> | <how to confirm it exists> |

## Field groups to know
| Object | Group | Examples (verify) |
|---|---|---|
| <Object> | <identity / status / amounts / dates / ownership> | <field> |

## Relationships
<Short text or ASCII: how the anchors connect.>

## Namespaces and packaging
<Managed-package namespaces vs native objects, and how to tell which an org uses.>

## Custom data model guidance
<When to extend with custom objects/fields and when to stay standard. Link to `knowledge/standards/data/objects-fields-sharing.md`.>

## How to enumerate from the org
- `sf sobject list --sobject all` then filter by the anchors or namespace.
- `sf sobject describe -s <Object>` for fields, relationships, record types.
- `sf org list metadata-types` to see which metadata types the org supports.
