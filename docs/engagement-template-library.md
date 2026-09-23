# Engagement template library

Admin page: `/admin/engagement-templates`.
API: `/api/admin/engagement-templates`.

## Scope delivered

This is the master-template stage requested before customer pages. It provides 15
draft templates: scoping, framework baseline, implementation project, maintenance
project and subtask definitions for each of ISO 27001, SOC 2 and GDPR. New templates
can also be created in the admin page. No customer records are created by loading,
editing or publishing masters. Tenant page design remains subject to the requested
Vanta page/flow review before its implementation.

Framework baselines preserve the shipped catalogue and its source hash. They contain
157 ISO 27001 tasks, 182 SOC 2 tasks and 156 GDPR tasks, with their requirements and
source references. Source provenance is immutable; customer definitions will be based
on published template rows, not silently regenerated from the source catalogue.

Scoping prompts cover business activities, offerings, customers/commitments, regions,
entities, locations, people, systems, data, suppliers, obligations, boundaries,
exclusions, applicability, assessment rules, subtask populations and open questions.
They contain no customer answers. Unknown answers are recorded as not assessed.

Project templates contain milestone sequence, dependency references, date anchors,
optional day offsets, instructions, evidence expectations and completion rules.
ISO includes Stage 1 / Stage 2, surveillance-year milestones and recertification;
SOC 2 records report type and assessment date/window; GDPR uses programme reviews.
The schedules must be agreed for each engagement; generic frequencies are not
asserted as mandatory legal/framework frequencies. Project milestones organise
the work; they do not add extra counted tasks to the framework denominator.

Subtask definitions support people and assets, event triggers, assessment method,
pass rules and evidence. They carry no population, completion or test results. The
tenant step must select the parent task and define the actual population and rules
before generating assignments. Five hundred employee assignments count through one
parent task, not as 500 framework tasks. Failed requires a recorded assessment
against a defined rule. No assessment means Not assessed. Overdue is independently
determined from unfinished work and its due date.

## Permissions and lifecycle

- Verified Global admin (`global_admin`) and PRVIS admin (`prvis_admin`) can author.
  The latter must actually be assigned by the identity system; this change does not
  assign roles or treat arbitrary `admin`/tenant roles as platform administration.
- Verified consultants can read published versions only. Draft changes and master
  history are not returned to them. Tenant admins cannot browse master templates.
- Drafts are editable. Publication validates rows, tags and dependency references,
  detects dependency cycles and requires a publication note.
- Published versions are immutable. New draft -> edits -> new publication retains
  all preceding published definitions. A draft does not hide the last published
  version from consultants. Archives stop new copies and preserve history.
- Prior versions can be restored into a draft. Restoration appends history.
- Each saved operation records actor, server time and old/new values. Undo is one
  unchanged edit by the same actor, never an overwrite of somebody else's later edit.
- Revisions use compare-and-swap for concurrent writers. No successful UI message
  precedes acknowledgement from the database. Failed edits retain their input.

Masters use `prvis_system.grc_engagement_templates`, one document per template.
Initial seed uses `$setOnInsert` only. Personal layout preferences use
`grc_template_preferences` and a hash of verified issuer/subject with independent
revision checks. Each master has a 12 MiB cap: writes fail rather than trimming
history. Published definitions and the private last-undo snapshot remain server-side.

## Existing grants integration / tenant boundary

The implementation does not create another licensing authority or change `/prvis`.
The adapter reads the existing grant app's `grants` approval records and propagated
`entitlements`. It requires both, checks validity and fails closed on missing data or
storage errors. This also checks the expiry on the grant because the current
propagation code writes `validUntil: null` to entitlements. It deliberately does not
use the legacy `hasFeature()` bootstrap fallback, which returns true on errors.

Tags map to existing modules: `iso-27001 -> iso27001`, `soc2 -> soc2`, `gdpr -> gdpr`,
under product `grc`. All tagged framework entitlements are required. The source
framework tag cannot be removed. A general GRC or template entitlement is not a
substitute for a framework entitlement. No consultant or admin bypass exists.

`prepareCopy()` is the tested server boundary for the next tenant-import stage. It
requires an explicit tenant-authorization callback before entitlement verification;
then it produces an independent copy of the latest published definition with source
ID/version/digest and empty answers, people, assets, evidence, results and subtasks.
It does not persist a tenant copy, consume a license or expose a public import API.
The future tenant endpoint must resolve the organisation, regional storage and
assignment permissions from verified records, recheck grants on the actual import,
and implement an idempotent copy. No tenant-import or demo-provisioning UI is claimed
as delivered in this template-only stage.

Demos will use the selected framework baseline with explicit demo entitlements.
They start without prefilled people/assets, answers, evidence or results. Consultants
and the PRVIS team fill these during practice. Creating demo tenants and Global-admin
rules for choosing comparison-framework summaries are later customer-stage work.

## Style, execution and verification

Uses the shipped CCL shell, typography, light/dark tokens and three-region layout.
Template rows use ID/Description, inline editing without pencils, anchored column
filters beside headings, resizing, custom note columns, searchable fields, one table
scroll container, Reset guidance and history. Metadata and multi-field edits use
Save/Cancel. Published and consultant views do not offer editing. Rows are paginated
at 100; server search includes fields outside the displayed page and hidden columns.

Server: authentication, roles, tags, validation, query/filter/sort, lifecycle,
publication, version copies, history, undo and persistence. Browser: rendering,
input collection, focus, event handling, column sizing, filter selections, requests
and transient drafts. No local/session storage, client-side licensing or semantic
completion evaluation. Saved theme/layout preferences are server-side. Responses
are private/no-store; HTML uses a script hash CSP and escapes displayed data.

Client execution review: 2026-09-23. Next review due 2026-10-23; owner: PRVIS Global
admin. Reassess response sizes (including potentially long history), browser
rendering, transient drafts and whether further rendering should move server-side.
No formal OWASP certification or independent security audit is claimed.

Build: `node scripts/build-engagement-templates.cjs` (commit generated page.json).
Tests: `node scripts/test-engagement-templates.cjs` and
`node scripts/test-template-editor.cjs`. Set TYPESCRIPT_MODULE and JSDOM_MODULE if
test dependencies live outside the repository. These use the real API handlers
with an in-memory database/auth harness, not a production database.

Manual check: open the admin link; open ISO scoping; click a description to edit;
filter a column; add a notes column; inspect History; publish with a note; confirm
rows become read-only; start a new draft; inspect Versions and restore into draft.
Consultant sees published versions only. A tenant-admin session must be denied.
The production server must be deployed separately before these changes are live.
