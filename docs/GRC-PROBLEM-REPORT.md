# GRC problem report

Each entry is dated. New findings are appended as new dated sections; existing entries are not rewritten.

---

## 2026-10-13 — Organization and tenant identity are guessed, not derived

**Reported by:** Vikas Sinha (owner), analysis by Claude during the Horizon production-readiness work.
**Status:** Open. GRC-side fixes are not started; Horizon is being aligned to the rule below in its own repository.
**Scope:** identity (login.prvis.com, `prvis/apps/identity`), Keycloak organizations, Grant (`prvis/apps/grant`), GRC (`prvis-grc/app`), and every product that consumes them (Horizon, HDR, Oziroh).

### 1. The rule (decided by the owner)

`orgId` and `tenantId` are **derived and definitive. They are never guessed.**

1. **Derived:** both come from the organization's full legal name (including jurisdiction suffix, e.g. "Prvis Pvt Ltd" vs "Prvis GmbH") with the existing `packages/entitlements/org-id.ts` algorithm: `derive10(salt, legalName)`, SHA-256 over `salt + legalName.trim().toLowerCase()`, read as an integer, first 10 decimal digits. Salts `prvis-org-id-v1:` and `prvis-tenant-id-v1:`.
2. **Definitive:** derived once, when the organization is created, recorded once, and from then on only read. No product re-derives from a typed name, picks between alternative claim fields, or accepts the IDs from a request parameter.
3. **Roles:** `orgId` is the external identifier (customer-facing: support, invoices, contracts, Grant contract, node DNS labels). `tenantId` is internal (data partition, audit). Both are 10 digits and distinct because the salts differ.
4. **Display:** every product shows the workspace the way the GRC CCL and programme pages do: the workspace **name** in the header and the workspace switcher; `orgId` alongside the name where identification matters (workspace settings, support, invoices); `tenantId` never shown to customers.
5. **Multi-tenancy:** every product instance handles one or many tenants with the same model. Shipping to a single tenant does not change it.

### 2. What is actually built (evidence)

Four identifiers are minted at three moments, and nothing links them:

| Identifier | Minted where and when | Stored in | Read by |
| --- | --- | --- | --- |
| Atlas org `_id` (24 hex, e.g. `6a206588539d994173a8a7a4`) | `prvis/apps/identity/app/api/admin/orgs/route.ts`, `insertOne` at org creation | Atlas `orgs` | session `activeOrgId`; Horizon's Grant binding (`horizon/scripts/provision_prvis_dashboard.mjs`, constant `ORG`) |
| Keycloak organization ID (UUID) | same request, `POST /admin/realms/{realm}/organizations` | Keycloak; `kcOrgId` in Atlas | token `organization` claim |
| `orgId` / `tenantId` (10 digits) | `prvis/apps/grant/app/api/entitlements/route.ts:91-92`, `deriveBoth(companyLegalName)` when an **entitlement** is created | Grant `grants` collection only | Grant `check` |
| `handle` (`@prvispvtltd`) | org creation | Atlas `orgs` | humans, URLs, Horizon's local tenant key |

Consequences visible in code:

- **Legal name is not an input at org creation.** `admin/orgs` takes `name`, `handle`, `domain`, `region`, `ownerEmail`. The derived IDs therefore cannot be produced at creation; Grant derives them later from whatever legal name is typed into an entitlement request. A typo yields a different, valid-looking `orgId`.
- **The derived IDs are never written back** to the org registry or to Keycloak, so no session token can carry them.
- **`deriveBoth` is used only by Grant.** `prvis-grc/app/packages/entitlements/org-id.ts` is byte-identical to the platform copy and is never called inside GRC.
- **GRC routes read different claim fields for the same concept:**

| Source expression | Files (prvis-grc, commit 47d44eb) |
| --- | --- |
| `claims.activeOrgId \|\| claims.organization?.id` | `api/questionnaire/[id]/export`, `api/questionnaire/[id]/analyse`, `api/vendors`, `api/vendors/[id]`, `api/compliance/audit-package` |
| `claims.orgId` | `api/compliance/org-controls` (21, 147), `api/compliance/generate` (292), `api/compliance/scan` (105), `api/compliance/ropa` (12, 29), `api/compliance/soa` (11, 46) |
| `claims.activeOrgId \|\| claims.orgId` | `packages/pbac/enforce.ts:39` |
| `session.orgId \|\| claims.orgId \|\| claims.org_id` | `api/auth/session/route.ts:28` |
| `rawUser?.orgId \|\| rawUser?.org_id` | `components/Nav.tsx:55` |
| `value.id \|\| value.orgId \|\| value.org_id \|\| value.tenantId \|\| value.tenant_id \|\| value.alias` | `components/workspace-switcher.tsx` (`normaliseOrg`) |

  Depending on which claim is populated, two GRC routes can file the same organization's records under **different partition keys** (Keycloak UUID in one, Atlas `_id` in another). `getOrgCollection(region, collection, orgId)` enforces *an* `orgId` on every query, but not that it is the *same* one across routes.
- **Request-parameter overrides exist:** `api/admin/policies/route.ts:21,43` and `api/admin/entitlements/route.ts:12` accept `orgId` from the query string or body (`|| orgId` fallback). This contradicts the platform rule "orgId is always extracted from verified session claims, never from request params" (`prvis/ARCHITECTURE.md`, Multitenant Enforcement) unless these are staff-only cross-tenant routes with an explicit staff authorization check; that check must be confirmed and the routes documented as the exception.
- **The switcher guesses the display name too:** `name || displayName || display_name || legalName || legal_name || alias || id`.

### 3. Why it matters

- **Isolation:** a partition key that varies by claim source can split one tenant's data across keys, or, if two schemes ever collide, merge tenants. Isolation must not depend on which claim a route happened to read.
- **Entitlement:** Grant entitles the 10-digit `orgId`; sessions carry the UUID or Atlas `_id`. Every product that checks Grant needs a translation table, which is exactly the mapping-error risk the reference design avoids. Horizon's current binding pairs a slug `tenant_id` with the Atlas `_id` as `org_id`, a third combination.
- **Support and billing:** the customer-facing `orgId` on an invoice must be the one every product shows and the one support can look up. Today it exists only in Grant.
- **Products downstream:** Horizon, HDR and Oziroh must inherit identity from the platform, not invent it. They cannot be correct while the platform is ambiguous.

### 4. Required changes (by component and host)

| # | Component (host) | Change |
| --- | --- | --- |
| G1 | identity `admin/orgs` and self-service onboarding (host1) | Require the full legal name. Derive `orgId` and `tenantId` with `org-id.ts` once, run the collision check, and store `{orgId, tenantId, legalName, displayName, handle, region, kcOrgId}` in the org registry with unique indexes on `orgId`, `tenantId`, `kcOrgId`. |
| G2 | Keycloak organizations (host1, prvis-idp1/2/3) | Store `orgId`, `tenantId`, `displayName`, `region` as organization attributes, written by G1 only. |
| G3 | Keycloak token (host1) | One protocol mapper emits one claim for the active organization: `prvis_org: {orgId, tenantId, name, region}`. |
| G4 | login.prvis.com session | Expose exactly `prvis_org`. Remove `orgId`, `org_id`, `activeOrgId`-as-identifier aliases once consumers have migrated. |
| G5 | Grant (host1) | Read `orgId`/`tenantId` from the org registry (by `kcOrgId` or `orgId`). Stop deriving from the legal name typed into an entitlement request; reject a request whose legal name does not match the registry. |
| G6 | GRC routes | Read identity only through one helper that returns `prvis_org` from the verified session. Replace every expression in the table in section 2. |
| G7 | GRC admin routes | Remove request-parameter `orgId` from tenant routes. Keep cross-tenant selection only in staff routes behind an explicit staff authorization check, recorded in the audit log. |
| G8 | GRC workspace switcher and headers | Display `prvis_org.name`; show `orgId` next to the name in workspace settings and support views; never display `tenantId` to customers. Delete the fallback chains. |
| G9 | Existing GRC data | Inventory which key each collection was written with (UUID, Atlas `_id`), then migrate to the decided partition key in one controlled operation with a before/after count per tenant. |

### 5. Open decision

**Partition key for stored data.** The proposal is `tenantId` (internal) on every record and storage prefix, with `orgId` external only. `prvis/ARCHITECTURE.md` currently says "orgId on every document" and GRC writes an `orgId` field. Either keep the field name and store the definitive `tenantId` value in it, or rename. This decides the scope of G9 and must be settled before G6 and G9 start.

### 6. Acceptance

- Creating an organization without a legal name fails.
- For a given legal name, identity, Keycloak attributes, the token claim, Grant, GRC and Horizon all show the same `orgId`, and stored data carries the same `tenantId`.
- No GRC route, component or package reads identity from any field other than `prvis_org`, and no tenant route accepts an organization ID from the request.
- The GRC CCL and programme pages and the Horizon console show the same workspace name for the same session.

### 7. Context of this discussion (2026-10-13)

- Raised while making Horizon production-ready on host2 (Horizon control plane), paired with the Horizon Agent and Oziroh, with authentication from Keycloak (host1) and entitlement from Grant (grant.prvis.com).
- The owner set the requirement that Horizon is SaaS and that every instance and connected product must handle one or many tenants using the same reference design as GRC, independent of whether a deployment serves one tenant.
- In reviewing that reference design, the identifiers above were traced through identity, Keycloak, Grant and GRC. The owner's ruling: the IDs are derived and definitive, never guessed; where Horizon deviates, Horizon is fixed; where GRC deviates, it is recorded here.
- Horizon's own corrections (deriving the IDs with the same algorithm and test vectors, keying tenants by them, showing the workspace name) are tracked in the Horizon repository on branch `deploy/host2-now-20261013`.
