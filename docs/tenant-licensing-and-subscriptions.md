# Tenant Licensing & Subscriptions — Design

Status: **approved for build, pending confirmation on marked items**
Supersedes: the enrollment-token mechanism built directly into `prvis-uni`
on 2026-09-06/07 (that work put Uni in the position of being its own
license authority, which is wrong -- see "What this replaces" below).

## Corrections this doc locks in (things I got wrong before this was written)

- **`grant.prvis.com` IS the licensing system -- the backend, the source of
  truth, for all of prvis and everything connected to it.** It already
  holds the real `entitlements` data and `propagateEntitlement()` logic.
  This system extends grant's own API with new routes for key
  generation/revocation/export -- it does not replace or bypass grant.
- **"My License and Subscriptions" is a TENANT-SCOPED FRONTEND ONLY**,
  living in `dashboard.prvis.com` (served by `apps/landing`). It has no
  separate backend or database of its own -- every action on this page
  calls grant.prvis.com's own (extended) API. The UI is tenant-facing
  because that's the right customer-facing surface; the authority behind
  it is still grant.
- **Uni is never a decision-maker on licensing.** It sits inside the
  customer's own, isolated, outbound-only network -- it cannot be an
  authority, only a client that checks in, ultimately against grant's own
  data (relayed down through Core, per the sync model below).

## Roles (new, tenant-wide layer)

| Role | Can do |
|---|---|
| `tenant_admin` | Full admin within this tenant. Assignable to a customer's own email **or** a prvis email (matches the existing cross-realm/identity-broker pattern -- a prvis consultant gets this role *inside* a specific customer's tenant, not a separate global role). Only role that can see/use the License page. |
| `User` | View + edit, within whatever the tenant otherwise grants. Cannot see the License page. |
| `reader` | View only. Cannot see the License page. |
| `auditor` | View audit-ready data specifically (narrower, compliance-focused view). Cannot see the License page. |

**Open question, not yet resolved:** how these four relate to the existing,
more granular group/feature-role model in
`docs/authentication-authorization-multi-tenant.md` (org groups, `<app>-access`,
`<client>:<feature>` roles). Treating these four as a distinct, tenant-wide
layer for now -- e.g. a realm-level role checked in addition to, not instead
of, the existing per-app group/feature checks. Needs an explicit pass to
reconcile properly; not blocking this build.

## The "My License and Subscriptions" page

The single, tenant-level place for everything a customer has purchased or
subscribed to, across **every** prvis product -- present (Core, GRC, Uni,
Uniper) and future (any product added later). Not scoped to any one
product; this is the universal licensing/subscription surface for the
whole tenant.

Lives at `apps/landing` (i.e. `dashboard.prvis.com`), a new route + tile in
the existing `apps-menu` catalogue, visible only to `tenant_admin` --
`User`, `reader`, and `auditor` cannot see this page at all, regardless of
what else they can otherwise access.

**View, for every product this tenant has (regardless of whether that
product needs an activation key at all):** subscription status, plan,
seat usage, expiry. This applies uniformly across the whole page --
pure-SaaS products (GRC today; anything similar added later) show status
only, since they're accessed by login/role, not an on-prem credential.

**Actions available (for products that ARE deployed, on-prem components
needing a credential -- Core, Uni, Uniper today; any similar future
product):**
- Generate a single Uniper activation key
- Generate a single Uni activation key
- Generate a single Core activation key
- Generate bulk keys: pick product (Uni/Uniper) + count (e.g. 25) -> returns
  **25 independent, unique, single-use keys** (never one shared/reusable
  key across many devices)
- All keys ever generated are listed on this same page (type, status,
  created, consumed-at, which device consumed it)
- Export: CSV / XLSX / PDF, a single key or all at once
- Revoke any key, at any time, from the UI
- Regenerate (revoke + issue a fresh replacement)

**Key properties:**
- Every key is single-use. Once consumed, dead forever -- no re-entry,
  no reuse, regardless of key type.
- Stored as a hash at rest (SHA-256 or equivalent), never plaintext,
  matching the pattern already used for the (now-superseded) enrollment
  tokens in `prvis-uni`.
- Tied to exactly one tenant + one product type (Uniper / Uni / Core).

**Revocation semantics:** revoking a key that's already been consumed by a
live device deactivates that device. Because everything downstream is
outbound-poll-based (see connectivity model below), "immediately" means
"as of that device's next check-in," not a live push -- there is no way to
reach into the customer's network to push this sooner.

## Sync model -- what actually flows down to Core

Core (`prvis-entitlement`, running inside the customer's own environment)
periodically, on its own outbound schedule, calls up to `grant.prvis.com`'s
own API (the actual backend behind the License page) and syncs:

- The three entitled counts (e.g. 250 Uniper / 15 Uni / 1 Core)
- A **partial fingerprint only** (last few characters) of every currently
  valid, not-yet-revoked key -- never the full key value

Core deliberately never holds full, usable key material at rest. If Core
itself were ever compromised, only partial fingerprints leak -- not working
credentials.

## Core as aggregator

When a real Uni or Uniper presents its own, full key to Core (directly, or
relayed via Uni), Core validates by matching the presented key's tail
against its own, locally-synced set of partial fingerprints:

- Match found, not yet marked consumed locally -> accept, mark consumed
  locally, count against the synced limit
- No match, or already consumed -> reject
- Core reports consumption back upward on its next sync cycle, so
  grant.prvis.com's own data -- and therefore the License page's
  view of it -- stays accurate

Core also independently tallies real, currently-connected Uni and Uniper
counts against the synced limits (250/15/1) -- this is separate from
per-key validation, and is the actual enforcement point for the seat
counts themselves.

**Open question, not yet confirmed:** enforcement philosophy at the seat-
count limit itself. Proposed (based on how Check Point / Comodo-Xcitium
handle this for endpoint security products specifically): soft enforcement
-- allow an over-limit enrollment rather than block a real endpoint from
getting protected, but surface "Overuse: N" prominently on the License
page for follow-up. Not yet explicitly agreed; flagging rather than
assuming.

## Connectivity requirement (strict, not soft)

Core, Uni, and Uniper **all** require outbound connectivity to this sync
path. If that connection is down: no license/config updates arrive, **and
no alerts are sent** -- the whole pipeline stops, not just the licensing
check. This is deliberate and not to be softened.

## The additive validation chain

Each level checks its own validity plus everything the level below it
already checks, all the way to grant.prvis.com (the actual authority) as
root:

```
Core (2)     = self + grant.prvis.com
Uni (3)      = self + Core (which already includes grant.prvis.com)
Uniper (4)   = self + Uni (which already includes Core + grant.prvis.com)
```

Layered on top of this validity chain: Core's own count-based enforcement
described above. The two are separate mechanisms -- one asks "is this key
still valid," the other asks "are we within the licensed seat count."

## What this replaces

The enrollment-token mechanism built into `prvis-uni` on 2026-09-06/07
(`enrollment_tokens` table, `/enroll` HTTP endpoint, `CreateEnrollmentToken`/
`ValidateAndConsumeToken` in `internal/db/store.go`, and the matching
`/admin/enrollment-tokens` admin endpoint) put Uni in the position of
generating and validating its own tokens -- making it its own license
authority. That is architecturally wrong given Uni's deployment inside an
isolated, outbound-only customer network, and needs to be reworked so Uni
only ever *presents* a key and checks in with Core, never issues or
validates one on its own authority.
