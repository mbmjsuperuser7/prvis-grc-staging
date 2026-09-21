# prvis-grc — Development Notes

This document tracks the state of this repo, what was done in this pass, and
what's deliberately deferred. Scope for this pass: get every page from the
wireframe zip built as a real, working, deployable route. Anything beyond
"does it work and deploy" is recorded below under Improvements, not built now.

## What this pass delivered

- Every route from the wireframe zip (`PRVIS-GRC-Wireframes-v58` /
  `webpage-build-v1`) is now a real page in `app/app/...`, matching the
  actual Next.js app-router location (not the one-level-shallow path some
  earlier pages were mistakenly pushed to).
- Full framework datasets restored for CIS Controls v8.1, VDA ISA 6.0, and
  BSI IT-Grundschutz (no sample/placeholder data remains anywhere in
  `control-library`).
- Fixed several real, build-blocking bugs found only by actually running
  `npm install && next build` from a fresh clone (not just `tsc --noEmit`):
  - `soc2.ts` had corrupted syntax from a manual-transcription error.
  - `package.json`'s `wrangler` version had a typo breaking peer-dependency
    resolution.
  - `globals.css` had three dangling `@import`s (`tailwindcss`,
    `tw-animate-css`, a nonexistent vendor file) left from an abandoned
    earlier scaffold — the actual fatal build error. Removed; confirmed
    nothing in the project uses Tailwind (no config, no utility classes).
  - `admin/product-plan/styles.css` was referenced but never pushed.
  - Four routes (`/my-work`, `/programme`, `/risk-management`,
    `/control-library`) collided at the static-export filename level with
    sibling `*.html`-named route folders from the wireframe's own export
    (e.g. `/my-work` → `my-work.html` on disk, colliding with the literal
    folder `my-work.html/`). Fixed by splitting each into a
    `force-dynamic` server `page.tsx` + `_Client.tsx`, matching the pattern
    already used elsewhere in this repo (`compliance/[frameworkId]`, etc).
    No behavior change, no links broken.
  - Stray placeholder stub files (`andanother.ts`, `controls.ts`, etc.)
    from a misconfigured automation task, removed.
- Verified end-to-end: fresh clone → `npm install` → `next build` exits 0,
  145 routes build clean, and GitHub's own CI (`build-and-push.yml`,
  builds and pushes the Docker image to GHCR) passes on the final commit.

## Known, deliberately deferred — Improvements

These are real gaps, found during this pass, that do **not** block the
pages working or deploying today. Tackle in a later pass.

### Authentication / authorization
- `/control-library`, `/admin/ccf/catalog`, `/admin/product-plan`, and the
  newly-added wireframe routes are **not** in `middleware.ts`'s auth
  matcher — they're reachable without a session today. Every other real
  feature area (`/compliance`, `/dashboard`, `/settings`, etc.) requires
  auth; these should too.
- `admin/ccf/catalog` and `admin/product-plan` are Prvis-internal staff
  tools, not customer-facing. There is currently no established pattern in
  this codebase for gating a route to Prvis staff only (as opposed to
  customer PBAC) — `STAFF_ROLE_POLICIES` exists in `packages/pbac/model.ts`
  but nothing reads it yet. This needs a first implementation, not just a
  wire-up.
- No route added in this pass calls `requireAccess()` /
  `hasFeature()`/`can()`. Per `docs/entitlement-and-authorization.md`,
  static/non-org-specific catalogue data (which is what most of these pages
  currently show) is deliberately exempt — but the moment any of them
  starts showing real per-org data, that exemption no longer applies and
  gating becomes mandatory.

### Data architecture — this is the big one
- `/control-library` (this pass's version) reads from static
  `lib/control-library/*.ts` files with ad-hoc `CC-XXX-001` IDs. This is
  disconnected from the real, already-built backend:
  `packages/db/src/grc/schema.ts` (`pcf_controls`, `framework_requirements`,
  `control_req_map`, `org_controls`), the seeder at
  `scripts/seed-grc-system.ts`, and `lib/pcf/*` (real PCF controls +
  cross-framework mapping, currently 15 controls / 61 mappings — thin
  coverage, but the right shape). `/api/compliance/org-controls` already
  correctly reads/writes all of this, with both gates (entitlement + PBAC)
  in place, and powers the existing `/compliance/[frameworkId]` page.
- The right fix is not "build a CCL backend" — it already exists. It's:
  point `/control-library`'s frontend at the real `org-controls` API (or an
  extension of it) instead of static files, and expand `PCF_CONTROLS`/
  `PCF_FRAMEWORK_MAP` coverage using the framework research already done
  this session (GDPR, NIS2, NIST CSF, HIPAA, ISO Annex A, SOC2, CIS, VDA,
  Grundschutz). Coverage expansion is a content task, not an architecture
  task, and is the single biggest lever for making the "customer knows
  what they need to improve and what's already working" objective real
  across frameworks rather than siloed per-framework.
- Two separate, currently-unconnected framework data systems exist:
  `lib/frameworks/*` (real, used by `/compliance`) and
  `lib/control-library/*` (this pass, static). These describe overlapping
  frameworks (SOC2, ISO 27001, HIPAA, NIS2, GDPR) under different ID
  schemes. Reconciling them is part of the same PCF-integration work above.

### Infra / deploy
- `deploy.sh` (in the `prvis` repo) unconditionally runs
  `docker compose build --no-cache "$app"` for every app including `grc`,
  but production `docker-compose.yml`'s `grc` service has no `build:` key
  (image-only, pulled from GHCR). Running the documented
  `sudo bash deploy.sh grc` would fail before ever pulling the new image.
  Needs a `grc`-specific branch in `deploy_app()` to `pull` instead of
  `build`. Manual workaround until fixed:
  `docker compose --env-file .env pull grc && docker compose --env-file .env up -d --force-recreate grc`.
- `setup-mongodb.js` uses pre-rename database names (`prvis-identity`,
  `prvis-grc`) — stale relative to the actual naming convention in
  `packages/db/index.ts` (`user-db-amer`, `grc-db-{region}`,
  `prvis_system`).

### Content completeness
- `PCF_CONTROLS` covers 11 of the 15 domains defined in `lib/pcf/domains.ts`
  (missing: cryptography, network-security, physical-security,
  compliance-governance).
- `PCF_FRAMEWORK_MAP` has 61 total requirement mappings across 10
  frameworks — real, correctly structured, but far from comprehensive
  (e.g. ISO 27001 alone has ~93 Annex A controls, 14 are mapped).

### Licensing
- `grant.prvis.com` / licensing integration explicitly out of scope per
  direction — not blocking, revisit later.

### Unified/cross-product layer
- `dashboard.prvis` (unified, cross-product dashboard) and tenant-wide
  user management live in the `/prvis` repo, not here. No data contract
  between GRC and that dashboard has been defined yet — worth designing
  once GRC's own data model (above) is real, so the contract is built
  against real data, not static files.



## Approved framework catalogue integration — 2026-09-21

This update supersedes the older ISO27001/GDPR framework UI entry points.
The approved standalone documents are served through staff-gated Next.js
route handlers at the existing URLs, with application navigation and exact
workbook downloads. CCL controls, source inventories, customer APIs and
existing database collections are preserved. Preview data remains local and
is now isolated per staff identity. Common-task consolidation is deferred.
See `docs/approved-ccl-integration.md` and `docs/validation/approved-ccl.json`.
