# prvis-grc

GRC (Governance, Risk, Compliance) as its own product — separated out from the `prvis`
monorepo and `prvis-core`, per direct instruction.

## Verbatim ask (unedited)

> "no, specifically focus on /prvis, /prvis-core and move the GRC related documentation
> (if notes are spread across goals and mixed with other topics - then create a duplicate
> of entire documentation) and move it in /prvis-grc. Also move ALL relevant GRC code -
> not just the documentation. prvis and axiona are different."

## What's actually in this repo

**`app/`** — the complete GRC application, copied from `prvis`'s `apps/grc/` (compliance
frameworks, questionnaires, vendor management, risk methodology, policies, evidence, ROPA,
SOA, tabletop exercises, remediation, templates, documents — the full product).

**`db/`** — GRC-specific database collections and schema, copied from `prvis`'s
`packages/db/collections/grc/` and `packages/db/src/grc/schema.ts`.

**`docs/`** — unambiguously GRC-specific specs, copied as-is (not duplicates — these files
are entirely about GRC, nothing mixed): `prvis-grc-data-model.md`, `prvis-grc-product-vision.md`,
`prvis-spec-frameworks.md`, `prvis-spec-iso27001.md`, `prvis-spec-soc2.md`.

**`deploy/Dockerfile.grc`**, **`scripts/seed-grc-system.ts`**, **`web/grc.html`** — the
GRC app's own Dockerfile, seed script, and marketing page.

**`duplicated-mixed-docs/`** — per the explicit instruction above: where GRC content was
mixed with other topics rather than being its own clean document, the **entire original
document is duplicated here**, not surgically extracted (extraction risks losing context
or misattributing mixed content). Two subfolders:
- `from-prvis/`: `ARCHITECTURE.md`, `CHANGELOG.md`, `CLAUDE_CONTEXT.md`,
  `CLOUDFLARE_ACCESS_SETUP.md`, `DEPLOY.md`, `devops-plan.md`, `prvis-visibility-plan.md`
  — all genuinely mix GRC with the rest of the `prvis` platform (identity, billing,
  marketing, deployment for every app, not just GRC).
- `from-prvis-core/`: `CHARTER.md`, `DASHBOARD-ARCHITECTURE-DECISION.md` — checked
  directly, both only mention GRC as a boundary marker ("GRC is out of scope for
  prvis-core, it's elsewhere") rather than substantive GRC content. Duplicated anyway per
  the explicit instruction to be thorough, but flagged here so it's clear why two mostly
  security-architecture documents are sitting in a GRC repo.

## What this does NOT include, and why

**Nothing has been removed from `prvis` or `prvis-core`.** The `prvis` monorepo has a real,
active deployment (`deploy/docker-compose.yml`, `deploy/Dockerfile.grc`, `deploy.sh`,
Hetzner/Cloudflare setup all reference `apps/grc` directly) — deleting it there without
also updating those deploy references would break a live system, not just tidy up a repo.
That's a separate, deliberate decision with real risk, not something to do as a side effect
of a copy operation. `prvis-core` was checked and confirmed to have no substantive GRC
code at all (only the two boundary-marker doc mentions above) — it was already correctly
scoped to exclude GRC from the start.

**Shared platform packages were not duplicated.** `packages/entitlements/` and
`packages/pbac/` (used by the GRC app, but also by `apps/account`, `apps/grant`,
`apps/identity`) were left in `prvis` — these are shared platform infrastructure, not
GRC's own code, and forking them here would create a second copy to keep in sync rather
than a clean separation.

## Open decision, not made here

Whether/when to actually remove `apps/grc` and related files from `prvis` (and update its
deploy scripts/compose files accordingly) once this repo is confirmed as the real home for
GRC going forward.



## Approved CCL pages — 2026-09-21

The reviewed ISO27001 and GDPR pages now serve directly at
`/admin/ccl/iso-27001` and `/admin/ccl/gdpr`, behind the existing global-admin
access checks. Control Library and the source catalogue link to them. Current
workbooks are in `ccl/` and downloadable from either route with
`?download=workbook`. See [integration, validation and deployment notes](docs/approved-ccl-integration.md).
