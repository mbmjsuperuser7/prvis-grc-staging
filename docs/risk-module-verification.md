# Risk Management verification

Scope: production-generated Risk Management HTML, client events, domain model, API access boundaries and shared admin navigation.

## Corrections

- Server validation failures remain visible inside the open dialog; entered values are retained for correction/retry.
- Register selection filters risk categories to the chosen register. Empty category configurations are rejected.
- Risk review queue no longer collides with the review-rule configuration route. It excludes archived risks and dates periodic reviews from the latest assessment, using the scheduled review rule (methodology interval as fallback).
- Invalid, malformed and prototype-property hash routes render a not-found state instead of throwing.
- Archived risks are read-only in the UI and server model.
- New inherent assessments cannot clear a pending residual reassessment and allow acceptance of an obsolete residual score.
- Fractional dimension weights can be entered. Invalid calendar dates and invalid required-field flags are rejected.
- Required fields has its own navigation entry. Tenant header and navigation labels identify the customer workspace.
- Dialog naming, error styling, toast contrast, tablet spacing, narrow-screen navigation and resize handling use the shared CCL style.

## Repeatable verification

Run from the repository root:

```sh
node scripts/build-risk-module.cjs
node --test scripts/test-risk-module.cjs scripts/test-risk-api.cjs scripts/test-admin-access.cjs scripts/test-admin-navigation.cjs
node scripts/test-risk-browser.cjs
```

The API/access tests require TypeScript (`TYPESCRIPT_MODULE` may point to an installed package). The browser test requires Playwright and Chromium (`PLAYWRIGHT_MODULE` and `CHROMIUM_PATH` may point to existing installations). Set `QA_SCREENSHOTS` to a local directory to capture desktop and mobile visual checks.

Browser coverage: every admin configuration page and tenant page in light/dark themes; invalid routes; configuration input open/cancel and numeric save; configuration add/remove and protected authority rejection; metadata, publication, draft restoration and archival; deployment into an empty tenant; search; all risk detail tabs; identification, assessment validation, treatment, measures, evidence, separate-person acceptance, monitoring, review queue, archival; import, template/module/snapshot downloads; read-only views; narrow-screen overflow and dialogs.

The browser uses production HTML and the actual domain model with isolated HTTP/session/storage fixtures. API tests separately verify authentication, authorization, origin protection, tenant isolation, grants and revision conflicts. These tests do not claim a production database or identity-provider integration test.
