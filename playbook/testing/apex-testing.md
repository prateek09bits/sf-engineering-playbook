---
title: Apex testing
applies-to: [apex]
triggers: [test, coverage, test data]
last-reviewed: 2026-12-18
---

# Apex testing

- Target **85%+ coverage per class**, and more importantly meaningful assertions. Coverage without assertions does not count.
- Every test class uses `@IsTest`. Tests do **not** rely on org data: `@IsTest(SeeAllData=false)` is the default. Create data in the test.
- Use a **test data factory** (`TestDataFactory`) for objects, with sensible defaults and overrides. Use `@TestSetup` for shared data.
- Cover: positive path, negative path (validation, bad input, exceptions), **bulk (200 records)**, and **permission** (`System.runAs` with a user holding only the intended permission set).
- Assert with `Assert.areEqual`, `Assert.isTrue`, `Assert.fail` and a message; avoid the legacy `System.assert*` in new code.
- Async code: wrap in `Test.startTest()`/`Test.stopTest()` and assert the outcome afterwards.
- Callouts: `Test.setMock(HttpCalloutMock.class, ...)`. No real callouts in tests.
- Time-dependent logic: inject time or use `Test.setCreatedDate` carefully. Do not depend on the current date.
- Avoid `Test.isRunningTest()` branches in production code.
- Tests are deterministic and independent. They do not depend on execution order.
- Run the full suite locally before a PR: `sf apex run test -o dev -c -r human -w 10`.
