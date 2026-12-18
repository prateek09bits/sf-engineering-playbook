---
title: LWC Jest testing
applies-to: [lwc]
triggers: [jest, unit test, component test]
last-reviewed: 2026-12-18
---

# LWC Jest testing

- Every component with logic has a test in `__tests__/<component>.test.js` next to it. Run with `npm run test:unit`.
- Test behaviour a user can see: rendered output, events fired, and what happens on error and empty states. Do not test private implementation.
- Mock wire adapters with `@salesforce/sfdx-lwc-jest` test wire adapters (`createApexTestWireAdapter`, `registerLdsTestWireAdapter`) and mock imperative Apex with `jest.mock`.
- Flush promises (`await Promise.resolve()`) after async updates; query through `shadowRoot`.
- Include an accessibility assertion for new interactive components (`await expect(element).toBeAccessible()` with `@sa11y/jest` when added).
- Clean up the DOM in `afterEach`.
- Coverage target: 80%+ for components containing logic. Run `npm run test:unit:coverage`.
