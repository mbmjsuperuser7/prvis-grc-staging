# Entitlement & Authorization — how this actually works, and how not to break it

This exists because the mechanism was built once, then went completely
unused for a long time, and the reason it went unused was that nobody
wrote down *where it lives* or *what to call*. This document is that answer.

If you're adding a new route that returns or modifies org-specific data,
read this first. If you don't, you will almost certainly recreate the exact
gap this document exists to close.

## The two gates, and why neither one is optional

There are two, genuinely separate questions, and conflating them was the
original mistake:

1. **Entitlement** — does the *org* even have this product/module at all?
   This is a business/billing fact, decided in `grant.prvis.com`, nothing
   to do with any individual person.
2. **PBAC** — given the org has it, can *this specific user* touch *this
   specific resource*? This is a per-person, per-resource fact, nothing to
   do with what the company paid for.

An org can be entitled to GRC and still have a user who shouldn't see a
specific vendor's file. A user can have a valid PBAC policy and still be
blocked outright if their org never paid for the thing at all. **Both
checks run, in that order, every time.** Skipping either one recreates a
real, previously-confirmed gap.

## Where the data physically lives

- **Entitlement**: MongoDB, `user-db-{region}`, collection `entitlements`.
  One document per `(orgId, product, feature)`. `feature` is overloaded
  slightly: for most products it's just `'access'` (the coarse "do you have
  this at all" flag); for `grc` specifically, it can also be a framework ID
  (`'iso27001'`, `'gdpr'`, `'hipaa'`, etc.) for module-level granularity.
- **PBAC policies**: MongoDB, `user-db-{region}`, collection `policies`.
  Schema in `packages/pbac/model.ts` — `Policy { identityId, orgId, product,
  actions, resource, resourceId, conditions }`.
- **The org's own real identity**: MongoDB, `user-db-{region}`, collection
  `orgs`. This is the one with `kcOrgId` — the actual Keycloak Organization
  UUID. **This is the real customer ID, not a typed name, not a domain.**

## How a change actually reaches a page — the real, physical chain

```
Admin approves a grant in grant.prvis.com
        │
        ▼
propagateEntitlement() writes a row into `entitlements`
(apps/grant/app/api/entitlements/route.ts — the PATCH handler,
 approve/cancel actions)
        │
        ▼
A GRC route runs requireAccess(claims, product, action, resource, resourceId)
(packages/pbac/enforce.ts)
        │
        ├─ Gate 1: hasFeature(orgId, product, resourceId||'access')
        │   → false → 403, stop here, nothing else runs
        │
        └─ Gate 2: can(userId, orgId, product, action, resource, resourceId)
            → false → 403
            → true  → the route proceeds, data is served
```

There is no separate "router" or central config file mapping URLs to
permissions. **The check lives at the exact point in the route's own code
where it's about to touch real data** — this is the standard, NIST/XACML
"Policy Enforcement Point" pattern; the PEP is not a separate system, it's
wherever the app already has the resource in hand.

## What to actually write, in a new route

```ts
import { requireAccess } from '@prvis/pbac'

const orgId = claims.activeOrgId || claims.orgId
if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

const gate = await requireAccess(claims, 'grc', 'read', 'document', frameworkId)
if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

// only past this point should any real data be fetched or returned
```

`resourceId` (the 5th argument, optional) is what makes framework-level
granularity real — pass the actual framework/document/vendor ID *you
already have in hand from the request itself* (a query param, a path
segment, a body field). **Never go look something up specifically to
answer "what resourceId is this" — if you're doing that, the ID was
already available before you started looking.**

## A real bug this exact pattern caused, and how to avoid repeating it

`requireAccess()`'s single `resourceId` parameter passes the *same* value
to both gates. That's only correct when `resourceId` is a **framework
name** (`'iso27001'`, `'gdpr'`) — because that's the only kind of value
`hasFeature()` understands (it checks `(orgId, product, feature)`, and
`feature` means a framework/module name, never a specific document's own
ID). Passing a document's or vendor's own ID as `resourceId` will make
`hasFeature()` fail every time — there's no entitlement row with a
document ID as its `feature`. This was caught and fixed in `export`'s
route during this exact pass — it *did* need per-document PBAC checking,
but the entitlement gate stayed coarse (`'access'`), called separately:

```ts
const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
if (!entitled) return NextResponse.json({ error: '...' }, { status: 403 })
const authorized = await can(claims.sub, orgId, 'grc', 'read', 'document', documentId)
if (!authorized) return NextResponse.json({ error: '...' }, { status: 403 })
```

Rule of thumb: if the value you'd pass as `resourceId` is a framework name,
`requireAccess()` is fine as one call. If it's any other kind of specific
resource ID (a document, vendor, or exercise's own `_id`), call
`hasFeature()` and `can()` separately, exactly as above.

## When to skip this entirely

Not every route needs it. `compliance/frameworks` (the static catalogue of
which frameworks exist, their names/categories/control counts) is
deliberately *not* gated — it's not org-specific data, and gating it would
incorrectly block people from even seeing what's available to subscribe to.
If a route returns the same thing regardless of which org is asking, it
almost certainly doesn't need this.

## A real, confirmed gap this codebase already hit — don't repeat it

`grant`'s own "Approve" button used to only update `grant`'s own internal
`grants` collection — a record of the *decision*, not the actual
entitlement. No app anywhere ever read from that collection. An admin
could approve something all day and nothing would change for the customer.
**Writing the decision down is not the same as it taking effect anywhere.**
If you build a new place that grants/revokes something, you must also wire
the actual propagation — check that the collection something else reads
from is the one you're writing to, not a parallel record of your own.

## The org ID and tenant ID — how they're actually generated

**Correction, stated directly**: an earlier version of this document said
`orgId` should be a Keycloak Organization UUID. That was wrong — introduced
without checking it against the original, already-established spec, and
has since been reverted. Do not build anything assuming KC Organizations
are involved in `orgId`/`tenantId` generation. They are not.

**The actual, correct mechanism**: `grant` derives both `orgId` and
`tenantId` deterministically from the customer's **full legal name**
(including jurisdiction suffix — "Acme Pvt Ltd", not just "Acme") via
SHA-256 with two different salts — see `packages/entitlements/org-id.ts`
(`deriveOrgId`, `deriveTenantId`, `deriveBoth`). 10 digits each, matching
`UUiD`'s own fixed-digit-length convention. Different salts for org vs.
tenant guarantee the two values are always distinct from each other, even
though both derive from the same input name.

Using the *full* legal name (not just a brand name) is deliberate — it
naturally disambiguates the common real-world case of the same brand
existing as separate legal entities in different jurisdictions ("Acme Pvt
Ltd" in India vs. "Acme Inc" in the US), since their actual legal names
differ even when their brand doesn't.

**Real, acknowledged limitation, not hidden**: two entities that happen to
share an *identical* full legal name (rare, but possible) would derive to
the same numbers. `grant`'s POST handler checks for this explicitly at
creation time and rejects with a clear error rather than silently
proceeding — this needs manual resolution, not an automatic override.

Never accept a typed `orgId`/`tenantId` directly from a form — only the
company's legal name should ever be manually entered; both IDs are always
derived, never typed.

## GRC-specific: sweep status

As of this pass, every route serving org-scoped data has both gates.
Deliberately excluded: `compliance/frameworks` (static catalogue, explained
above), and `vendor-token/[token]`, `vendor-token/[token]/submit`,
`vendor/register` (no session/orgId at all — purely token-based vendor
access, where the token itself, created via `grantVendorToken()`, already
is the authorization).

If a new route is added later and doesn't fit either of those exclusion
reasons, it needs `requireAccess()` (or the separated `hasFeature()`/`can()`
calls, per the caveat above) — same as everything else in this pass.

## The other, separate entitlement store — don't confuse them

`prvis-core` (Wazuh/Fleet/DefectDojo stack) has its **own, completely
separate** entitlement table — Postgres, not MongoDB, queried via its own
`/admin/set` and `/products` endpoints, keyed by a plain `customer` string
rather than the Mongo `orgId`. It is not the same system as everything
described above. See `prvis-core`'s own docs for that one specifically —
don't assume the two are interchangeable or synced with each other (they
currently are not).
