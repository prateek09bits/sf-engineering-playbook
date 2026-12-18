---
title: Objects, fields and sharing
applies-to: [data-model, all]
triggers: [object, field, relationship, record type, sharing, OWD]
last-reviewed: 2026-12-18
---

# Objects, fields and sharing

> **Rules, not facts.** Limits, API versions, component and command names, and CLI flags in this file reflect the review date. Look them up live with `playbook-lookup`. Our own targets are in `knowledge/standards/POLICY.md`.

## Objects and fields

- Reuse standard objects before creating custom ones. Create a custom object only when the entity truly differs.
- Every custom field has: description, help text where users need it, correct data type, and a deliberate required/unique setting.
- Prefer **Master-Detail** when child records must not exist without a parent and should inherit sharing, and **Lookup** otherwise. Know that Master-Detail limits and cascade deletes affect data loads.
- Use picklists (global value sets for shared lists) rather than free text for controlled values. Use restricted picklists where integrity matters.
- Avoid formula fields that cross many relationships on large objects; mind query performance and the compile-size limit.
- Index decisions: use External Id and unique fields for integration keys. Plan for selective queries on objects expected to exceed hundreds of thousands of rows.
- Do not store secrets or unmasked sensitive data in plain fields. Use Shield Platform Encryption or masking where policy requires.
- Avoid record types unless processes, layouts or picklists genuinely differ.

## Sharing

- Set OWD to the **most restrictive** level the business allows, then open up with roles, sharing rules, teams, or Apex managed sharing.
- Prefer **permission sets** and permission set groups over profiles. Profiles stay minimal. Grant by capability.
- Design the sharing model before building; changing OWD late forces recalculation and can break behaviour.
- Consider data skew (a very large number of children on one parent, or many records owned by one user; look up the platform's current guidance and thresholds) in the design for large volumes.
- Every new object, field, Apex class, page and tab must be granted through a permission set (see `security/crud-fls-sharing.md`).
