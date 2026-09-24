# Risk Management integration — v1

## Apply without replacing existing GRC pages

The module is integrated into the repository. There are no dependency,
Docker, workflow, session or grants changes. Admin navigation links are installed
in the CCL pages, engagement templates and source catalogue.

Run:

```sh
node scripts/build-risk-module.cjs
node --test scripts/test-risk-module.cjs
TYPESCRIPT_MODULE="$PWD/app/node_modules/typescript" node --test scripts/test-risk-api.cjs
cd app
npx next build
```

Use the existing repository deployment process only after the build and real
identity/database smoke tests pass. Node 20+ is required. Do not serve the offline
preview as an authenticated customer application.

## Entry points

| Audience | Route |
|---|---|
| PRVIS admins / published consultant read | `/admin/risk-management` |
| Active customer organisation | `/risk-workspace` |
| Master API | `/api/admin/risk-management` |
| Active tenant API | `/api/risk-module` |

Page subsections use hash routes so navigation remains usable in the standalone
Windows HTML as well as the authenticated page. For example:
`/admin/risk-management#criteria`, `/risk-workspace#overview`,
`/risk-workspace#risk/<risk-id>/assessment`.

The new tenant path is intentionally additive: existing `/risk-management` reference
routes are not removed. Replace the old reference entry only after reviewing this
module and integrating production source/team/evidence pickers. The admin entry is linked beside Engagement templates.

## Page mapping

| Supplied reference | New page |
|---|---|
| Risk register | Tenant `#overview` |
| Setup | `#setup` |
| Methodology catalogue/editor | `#methodologies` |
| Methodology history | Module `#versions` and `#history` (separate methodology lifecycle pending) |
| Scales, dimensions, bands | `#criteria` |
| Registers / categories | `#registers` / `#categories` |
| Acceptance authorities | `#authorities` |
| Review rules | `#review-rules` |
| Scenario library | `#library` |
| New risk | Add risk form, or Identify risk from a library scenario |
| Risk detail / assessment | `#risk/<id>/record` / `#risk/<id>/assessment` |
| Treatment / acceptance | `#risk/<id>/treatment` / `#risk/<id>/acceptance` |
| Monitoring / history | `#risk/<id>/monitoring` / `#risk/<id>/history` |
| Reviews / reports | `#reviews` / `#reports` |
| Import / snapshots | `#import` / `#snapshots` |
| Earlier comparison pages | Retained unchanged in the supplied reference ZIP |

## Storage and authority

Masters: `prvis_system.grc_risk_master`, `_id=risk-management`. Initial seed is
`$setOnInsert` and never overwrites an existing master. Only verified `global_admin`
or `prvis_admin` may write. Consultants receive the latest published definition,
never private drafts/history. Tenant roles cannot browse masters.

Tenant modules: regional `grc_risk_modules`, `_id=orgId`, with matching `orgId`
in every query/update. Tenant IDs come exclusively from the verified session's
`activeOrgId`. Organisation region is read from the authoritative identity record;
missing/unknown regions fail closed. Neither body nor URL may select another tenant.
The unique primary key enforces one copy even during concurrent deployment requests.

Configure `APP_PUBLIC_URL` as the actual GRC origin. The adapter reads the existing
grant application's records using `RISK_MODULE_ENTITLEMENT` (default
`risk-management`). That module key must match the existing grants catalogue; this
patch does not issue grants, create billing products or assume that ISO entitlement
implicitly grants the whole Risk Management module. If your catalogue uses another
key, set the variable. It requires both active, date-valid authoritative grant and
propagated entitlement. No permissive entitlement fallback is used.

PBAC must authorize `product=grc`, `resource=methodology`,
`resourceId=risk-management`, action `read`/`write` for the selected organisation.
A grant does not itself assign a user. Master administration does not bypass tenant
PBAC or licensing. Existing identity/invitation provisioning remains the authority.
Acceptance additionally requires the role named by the configured rating authority.

Template `frameworks` tags (optional ISO 27001/SOC 2/GDPR) use the existing framework
entitlement adapter on deployment. All selected tags are required. Generic framework
context guidance does not itself confer a framework entitlement. Customer copies
cannot alter source tags through the API.

## Semantics

A published definition is copied, not referenced as mutable tenant configuration.
Source version/definition remain pinned; later master changes do not migrate tenants.
Publication and tenant mutations use a revision precondition plus database CAS.
Success is shown only after persistence acknowledges the write. Errors leave modal
inputs in place. Deployment collision returns 409. No local storage is used in the
production UI; the preview holds demonstration state only in memory.

Configuration changes invalidate acceptance and mark every risk for reassessment.
Measures require owners, dates, control/capability references and evidence references.
A measure cannot verify while a blocker remains unverified. Acceptance requires a
residual assessment after changes, a treatment decision, completed verification,
configured authority, separation (or explicit small-company exception), rationale and
future expiry within the authority limit. Monitoring observations invalidate acceptance.

The document-size guard rejects rather than deleting history. Snapshot exports freeze
the configuration and risk records at creation. These are API-level immutability
properties; privileged database writers remain outside that boundary.

## Validation boundaries

Tests use a mocked database and verified-claims harness. No live credentials, grants,
PRVIS IDP environment, production DB or full repository dependency build was exercised.
See the accompanying BUILD-STATUS.md for remaining product work. In particular,
identity/source/evidence reference validation, fine-grained risk permissions and
cross-module event ingestion are not represented as completed integrations.
