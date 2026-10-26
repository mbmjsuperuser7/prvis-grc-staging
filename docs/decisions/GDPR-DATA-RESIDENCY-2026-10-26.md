# Data residency (GDPR) and the MongoDB Atlas credential leak -- 2026-10-26

Recorded in both repositories (`prvis` and `prvis-grc`), identical. Dated; later additions are dated separately.

## Context
PRVIS apps store data in MongoDB Atlas, three clusters: **EU** (Ireland), **Americas** (N. Virginia), **APAC**
(Singapore). The shared package `@prvis/db` (repo `prvis`, `packages/db/index.ts`) decides which cluster is used; GRC
(repo `prvis-grc`) uses the same package. Keycloak keeps its own data in Postgres on host1 (Hetzner Nuremberg, EU).

## Problem and evidence (traced in code and on host1, 2026-10-25/26)
`@prvis/db` has three ways to store data:

| Function | Cluster | Regional |
|---|---|---|
| `getRegionalCollection` / `getUserCollection` (`grc-db-eu/amer/apac`) | region of the organisation | yes |
| `getRegionalUserCollection` (`user-db-eu/amer/apac`) | region of the user | yes |
| **`getIdentityCollection` / `getIdentityDb` (`user-db-amer`)** | **always Americas** -- code comment: "Still Americas-only for now" | **no** |

Also: `normalizeRegion` maps an unknown region to **Americas** ("safe default").

Usage (repo `prvis`, branch grant/session-security-20261025): `getIdentityCollection` is used by identity (39 files),
grant (34 files), account (1 file). Americas-only collections include **users** (profiles, email, phone), **orgs**,
**invites**, **account_links**, **sso_configs**, **audit_log**, **audit_events**, **policies**, **grant_orgs** (tenants
with their contact persons), **grant_orders**, **grant_audit**, entitlements, grants, license_keys and Grant's other
collections. In `prvis-grc`, compliance data (org_controls, evidence, documents, org_context, risk_methodologies) is
regional by organisation region; **orgs**, **policies** and **ai_usage_log** go through `getIdentityCollection`
(Americas).

| Service | Where its personal data lives | Status |
|---|---|---|
| Keycloak (accounts, emails, password hashes) | Postgres on host1 (EU), all users | stays on host1 for now (decision below) |
| Sign-in app (identity) | Atlas Americas, all users | **EU users' personal data in the US** |
| GRC | compliance data regional; orgs, policies, AI usage log Americas | partly |
| Grant (incl. 2026-10-25 build: templates, prices, payment links, notifications) | Atlas Americas | **same problem**; added to by Claude on 2026-10-25 without flagging it |
| Horizon (host2) | own control database on host2, not regional | **to be traced** |

## Why it matters
EU personal data stored in the US is a transfer to a third country under GDPR (Chapter V) and does not meet the goal
that customer data stays in its region. The regional functions already exist; most code does not use them.

## Decision (Vikas, 2026-10-26)
- **Keycloak stays on host1** until real user load requires regional instances.
- **The backends send each user's and organisation's data to the MongoDB cluster of their region.** This applies to
  identity, Grant, GRC and (after tracing) Horizon.
- Reason: data residency per region (GDPR); Keycloak's location is a separate, later step driven by load.

## Verbatim (Vikas, 2026-10-26)
> SO TRACE HOW KC and GRC are USING MONGo. I'D EXPECT THE SAME FROM HORIZON TOO, TO MEET THE GDPR
>
> ok, note this down too in a PR in /prvis, and in /prvis-grc, all of these in both places. the KC will remain on host1 until we have real users loading it up. but the backend should send the data to Mongo-db in their resp region.

## What changes (design first, for approval before any code)
1. `@prvis/db`: personal data routed by the region of the user / organisation (no Americas default for personal data;
   an unknown region is an error, not Americas).
2. identity, Grant, GRC (orgs, policies, ai_usage_log): move to the regional functions.
3. Migration of existing EU and APAC records out of the Americas cluster, verified, with rollback.
4. Horizon: trace its personal data, then the same model.

## Atlas credential leak (2026-10-25) -- incident record
- **What:** the password of Atlas database user `prvis` (used by all three clusters) was printed into a chat by a
  read-only report Claude wrote (`host1-facts2.sh`): its masking hid values by variable name and missed passwords
  inside connection addresses (`MONGODB_URI_*`). Fixed in commit 8dab032 (addresses masked; tested, no leaks).
- **Exposure check:** the password is in no commit of any branch of any of the 63 repositories under
  `mbmjsuperuser7` (full history; two large forks contain no commits by `mbmjsuperuser7`).
- **Users of the password (host1 inventory, 2026-10-26):** containers prvis-identity, prvis-grc, prvis-grant,
  prvis-account (via `/opt/prvis/deploy/.env`); Grant's binding files in `/var/lib/prvis/horizon-grant-bindings-*`
  (addresses written out in full); snapshots of the identity release tool in `/opt/prvis/.identity-deploy/*`.
  `/opt/prvis/deploy/.env` is mode 664 (readable by every local user) -- to be 600.
- **Rotation plan:** (1) inventory -- done for GitHub and host1; (2) narrow Atlas Network Access if it allows
  0.0.0.0/0; (3) new Atlas user with the same roles, password generated in Atlas, entered on host1 through a hidden
  prompt (never in chat); (4) switch script, tested in the sandbox first: test the new user against all three
  clusters, back up, update `.env` and the binding/snapshot files, restart the four containers with their current
  Compose files, verify, automatic restore on failure; (5) watch 24 h; (6) delete user `prvis`.

## Status
- 2026-10-26: recorded. Rotation: inventory done; waiting for Atlas roles and Network Access. Data residency: design
  to follow after the rotation.
