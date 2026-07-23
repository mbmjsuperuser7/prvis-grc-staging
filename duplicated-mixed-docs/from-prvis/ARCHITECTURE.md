# Prvis Platform — Page Map, Flow & Architecture

## Guiding Principles

1. `login.prvis.com` is the ONLY auth authority. No other app does auth.
2. Keycloak is the ONLY IdP. Google/MS/GitHub live inside Keycloak.
3. All apps verify the shared JWT. They never initiate OAuth.
4. Frontend is never authoritative. Backend is source of truth.
5. One cookie (`__Secure-prvis-session`), one domain (`.prvis.com`), one secret.

---

## Auth Flow (correct)

```
User visits any protected page (e.g. landing.prvis.com/dashboard)
        ↓
App middleware checks __Secure-prvis-session cookie
        ↓ (missing/invalid)
Redirect → login.prvis.com/login?callbackUrl=https://landing.prvis.com/dashboard
        ↓
User clicks "Continue with Google"
        ↓
signIn('keycloak', { callbackUrl }) — NextAuth → Keycloak
        ↓
Keycloak → Google OAuth (browser goes to accounts.google.com)
        ↓
Google authenticates → returns to Keycloak callback
        ↓
Keycloak creates/fetches user → returns OIDC token to NextAuth
        ↓
NextAuth JWT callback → provisions user in MongoDB if new
        ↓
Sets __Secure-prvis-session cookie on .prvis.com
        ↓
Redirects to callbackUrl (landing.prvis.com/dashboard)
        ↓
User is home. Done.
```

---

## App Map

### login.prvis.com (apps/identity)
**Role:** The ONLY auth authority. Issues JWT. Handles onboarding.

| Page/Route | Job | Protected |
|---|---|---|
| `/` | Redirect → `/login` | No |
| `/login` | Sign in UI. signIn('keycloak'). Reads callbackUrl. | No |
| `/onboard` | New user setup: org name, region, access model | Yes (needs session, not onboarded) |
| `/invite/accept` | Accept org invite via token | No (public invite link) |
| `/api/auth/[...nextauth]` | NextAuth handler — ONLY instance in platform | — |
| `/api/onboard` | POST: saves org name/region to MongoDB, triggers JWT update | Yes |
| `/api/invite` | GET: validate invite token. POST: accept invite. DELETE: revoke | Yes |
| `/api/detect-region` | GET: returns CF-IPCountry based region | No |
| `/api/health` | Health check | No |

**Connections:** Issues cookie → all other apps read it. Redirects to `landing.prvis.com/dashboard` after auth.

---

### landing.prvis.com (apps/landing)
**Role:** User's home page after login. Orchestrator. Shows all accessible modules.

| Page/Route | Job | Protected |
|---|---|---|
| `/` | Redirect → `/dashboard` | No |
| `/dashboard` | Module cards (GRC, XDR, MDM, Account). User profile summary. | Yes |

**Connections:** Reads `__Secure-prvis-session`. Links out to `grc.prvis.com`, `account.prvis.com`. If no session → `login.prvis.com/login?callbackUrl=https://landing.prvis.com/dashboard`.

---

### grc.prvis.com (apps/grc)
**Role:** GRC module. Questionnaires, risk, documents, templates.

| Page/Route | Job | Protected |
|---|---|---|
| `/` | Redirect → `/dashboard` | No |
| `/dashboard` | Overview: questionnaires, documents, risk summary | Yes |
| `/questionnaire` | List + manage questionnaires | Yes |
| `/documents` | Document library | Yes |
| `/documents/[id]` | View/edit document | Yes |
| `/templates` | Framework templates (ISO, SOC2, etc.) | Yes |
| `/templates/[slug]` | Template detail | Yes |
| `/settings/team` | Team management | Yes |
| `/settings/risk-methodology` | Risk scoring config | Yes |
| `/vendor/[token]` | Public: vendor fills questionnaire (no login needed) | No |
| `/api/questionnaire` | CRUD questionnaires | Yes |
| `/api/documents` | CRUD documents | Yes |
| `/api/documents/[id]` | Get/update specific document | Yes |
| `/api/templates` | List templates | Yes |
| `/api/templates/[slug]` | Get template | Yes |
| `/api/vendor-token` | Create vendor access token | Yes |
| `/api/vendor-token/[token]` | Validate vendor token | No |
| `/api/vendor-token/[token]/submit` | Submit vendor questionnaire | No |
| `/api/export` | Export questionnaire/doc as PDF/CSV | Yes |
| `/api/sign` | Document signing | Yes |
| `/api/ai/customise` | AI customisation of questionnaire | Yes |
| `/api/policies/delegate` | PBAC policy delegation | Yes |
| `/api/entitlements` | Check user entitlements | Yes |
| `/api/admin/entitlements` | Admin: manage entitlements | Yes (admin) |
| `/api/admin/methodology` | Admin: risk methodology config | Yes (admin) |
| `/api/admin/policies` | Admin: PBAC policies | Yes (admin) |
| `/api/health` | Health check | No |

**Auth:** Middleware verifies `__Secure-prvis-session`. No OAuth. API routes use `getServerSession(authOptions)` where `authOptions` has zero providers.

**Connections:** Reads shared JWT → extracts `userId`, `orgId`, `region`. Queries `@prvis/db` regional cluster. Uses `@prvis/pbac` for authorization. Links to `account.prvis.com` for billing/profile.

---

### account.prvis.com (apps/account)
**Role:** User profile, org settings, billing, entitlements, team.

| Page/Route | Job | Protected |
|---|---|---|
| `/` | Redirect → `/profile` | No |
| `/dashboard` | Account overview | Yes |
| `/profile` | User profile: name, email, photo, linked accounts | Yes |
| `/org-settings` | Org name, region, access model | Yes (org_admin) |
| `/entitlements` | View active subscriptions and feature access | Yes |
| `/api/profile` | GET/PATCH user profile and org | Yes |
| `/api/entitlements` | GET entitlements for user/org | Yes |
| `/api/health` | Health check | No |

**Auth:** Same as GRC — middleware only, no providers.

---

## Packages (shared)

| Package | Job |
|---|---|
| `@prvis/db` | Regional MongoDB router. Identity always on Americas. Customer data on regional cluster. |
| `@prvis/pbac` | Policy engine. `can(userId, action, resource, orgId)` — single authorization truth. |
| `@prvis/entitlements` | Feature gating. Checks if org/user has access to a feature. |
| `@prvis/geo-region` | CF-IPCountry → region mapping. Used at onboard and in JWT. |

---

## What does NOT exist yet (GOALS backlog)

| Item | Priority |
|---|---|
| `@prvis/auth-sdk` — shared JWT verification package for all apps | High |
| Central authorization service — `can(user, module, action, org)` single endpoint | High |
| Token lifecycle: revocation, logout propagation across all apps | High |
| Keycloak SCIM/federation for enterprise SSO | Medium |
| Observability: auth tracing, correlation IDs, session diagnostics | Medium |
| `xdr.prvis.com` — XDR module | Planned |
| `mdm.prvis.com` — MDM module | Planned |
| Per-tenant Keycloak realm auto-provisioning | Planned |
| RBAC + PBAC hybrid for custom roles | Planned |
| Public profile: `prvis.com/u/<username>` | Planned |

---

## Security rules that must hold

| Rule | Enforced by |
|---|---|
| All auth flows go through login.prvis.com | Next.js middleware in each app |
| Cookie: `__Secure-prvis-session`, `sameSite=none`, `secure=true`, `domain=.prvis.com` | auth.ts in identity; verified by middleware in all apps |
| Same `NEXTAUTH_SECRET` across all containers | docker-compose env var |
| Keycloak never in browser redirect path (server-side only for token refresh) | auth.ts architecture |
| No OAuth providers in GRC/account/landing/future modules | Code review gate |
| API routes never trust frontend claims — always verify JWT server-side | `getServerSession(authOptions)` in every API route |
| Vendor token routes are the only public API endpoints in GRC | middleware matcher excludes `/vendor/*` |

---

## GRC Storage Architecture

### Evidence Traceability Chain

```
Framework (e.g. ISO 27001)
  └── Requirement (e.g. A.8.5 — Secure authentication)
       └── PCF Control (e.g. pcf:ac:mfa-privileged)
            └── Evidence Item
                 ├── Metadata → Atlas grc_evidence_registry (orgId-scoped)
                 └── File     → MinIO/S3 bucket/{orgId}/{controlId}/{evidenceId}/file
```

### Storage Layers

| Layer | What | Where | Isolation |
|---|---|---|---|
| System data | Frameworks, PCF controls, mappings | Atlas prvis_system DB | Prvis-owned, no tenant data |
| Tenant metadata | Control status, evidence metadata, tasks | Atlas grc DB (per region) | orgId on every document |
| Evidence files | PDFs, screenshots, CSVs | MinIO containers (→ Hetzner S3) | orgId in key prefix |

### ⚠️ MinIO Containers — Temporary

Three Docker containers (`prvis-minio-us`, `prvis-minio-eu`, `prvis-minio-apac`) run on host1.
**These must become Hetzner Object Storage buckets** when:
- host1 disk > 70% used, OR
- First enterprise customer onboards, OR
- Before any SOC 2 / ISO 27001 audit engagement

Zero code changes needed — same S3 API. Change 3 env vars only.
See: `docs/specs/prvis-grc-data-model.md` §8.1 for migration steps.

### Multitenant Enforcement

- **DB:** `getOrgCollection(region, collection, orgId)` injects orgId into every query. Cannot be bypassed.
- **Storage:** Every key is prefixed `{orgId}/`. Presigned URL generation rejects keys not starting with caller's orgId.
- **API:** orgId is always extracted from verified session claims, never from request params.

