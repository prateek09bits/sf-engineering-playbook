---
title: <Cloud name> - discovery and audit
cloud: <cloud-id>
last-reviewed: YYYY-MM-DD
---

# <Cloud name>: discovery and audit

## Questions to answer before design
1. <question, and why it matters>

## Org probes (read-only)
Absence of a signal is **not** proof the cloud is unused. Run these with the `sf` CLI against the target org.

**Read the result, not just the exit code.** Treat an object as absent only when the error code is `NOT_FOUND`.
Any other failure (shell or quoting error, authentication, network) means **the probe failed**; record it as
"unknown", never as "absent". Verify: on Windows, `sf data query -q "..."` has failed with a shell path/quoting
error; try `--file <query.soql>`, and if that also fails report the probe as failed.

| Signal | How to probe | What it tells you |
|---|---|---|
| `object:<ApiName>` | `sf sobject describe -s <ApiName>` | The object exists, so the feature or package is likely enabled |
| `namespace:<prefix>` | `sf data query -q "SELECT NamespacePrefix, Status FROM PackageLicense"` | A managed package is installed |
| `metadata-type:<Name>` | `sf org list metadata-types` | The org supports that metadata type |
| `license:<Name>` | `sf data query -q "SELECT MasterLabel, Status FROM PermissionSetLicense"` | A permission set licence is provisioned |

## What to record in the project audit
<Facts a requirements review should capture: what exists, what is customised, volumes, gaps against requirements.>

## Risks
- <risk>

## Acceptance checks
- <check that proves a requirement for this cloud is met>
