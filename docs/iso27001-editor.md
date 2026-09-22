# ISO 27001 CCL — design-standard upgrade

Route: `/admin/ccl/iso-27001`. Reference: `prvis-page-design-standard.md` v1.1.

## Preserved domain content

The approved source catalogue and embedded workbook are retained byte-for-byte
within their existing document fields. There are 157 tasks (120 Annex A and 37
management-system tasks), 93 Annex A controls, 30 clause requirement references
covering clauses 4–10, and 186 qualified control-to-clause source relationships.
PRVIS-authored summaries and source-review-pending notices remain explicit.
No task count or status is presented as proof of control effectiveness.

Tasks, Annex A, Statement of Applicability, Controls and Requirements remain
separate views. Task mappings and Scope & applicability are also available.
Source control/clause relationships retain their supporting versus selection/
comparison qualifications. They are shown in Clause relationships, separately
from editable task primary/supporting mappings. They are not converted to automatic
claims of clause completion. Source decomposition rationales are available through
Columns. Original task scope, responsibility, boundary and source-review fields
remain available and searchable.

## Interaction and persistence

SOC 2-style hover/click cell editing, Id/Description task headings, autosave,
old/new history, last-batch undo, recoverable deletion, adjustable/pinned/hidden
columns, custom typed columns, saved views, bulk task editing, discussions,
read-only auditor preview, same-table column filters, hover/focus filter icons,
Reset guidance and keyboard shortcuts are included. There is one horizontal table
scrollbar. Controls show recorded implementation alongside derived implemented-task
counts. SoA does not infer implementation from those counts.

SoA is a coherent multi-field transaction: clicking a SoA field opens its editor
with Save decision/Cancel, because exclusion and Not applicable implementation must
be saved together. Inclusion/exclusion requires justification; Implemented requires
inclusion and evidence. Owner and review date are validated on the server. Old/new
history covers SoA fields. Clause obligations cannot be marked Not applicable and
the management-system category cannot be scoped out.

The verified `global_admin` gate applies to document, workbook and API. This is a
staff master, not a customer project or live tenant SoA. Data and preferences are
isolated from SOC 2 in `ccl_iso27001_workspaces` / `ccl_iso27001_preferences`, workspace
key `iso27001-staff-catalogue-v2`. Identity, origin, JSON/body limits, revision checks,
atomic state/history writes and private/no-store responses follow the SOC 2 pattern.

No ISO editor localStorage/sessionStorage/IndexedDB access remains. Browser code
handles rendering, transient drafts, focus, events and transport; server modules
handle queries, validation, commands, persistence, history, import/export and undo.
The response strips the seed/workbook and uses a script-hash CSP. The browser still
receives an authorized workspace snapshot, not only the visible rows. DOM rendering
and payload reduction remain monthly review candidates, as for SOC 2.

## Existing browser-local work

Old browser storage is neither read nor deleted. Before deployment, users with
local work should export a backup from the old page. Import that file explicitly
using Restore backup; importing affects the shared master, not just one browser.
The server verifies the catalogue fingerprint and validates the resulting state.

Legacy task records (including their comments/history/support/contribution fields)
and SoA records are retained in a private `Legacy import record` custom field.
They remain unverified source records, not newly authenticated audit history.
Server history attributes the import to the verified importing administrator.
Legacy Completed status is preserved as `Completed (legacy)`; it is not silently
promoted to the stricter Implemented state. Oversized or invalid imports are rejected
without partial writes. Keep the original backup for its original provenance.

## Source and build

- ISO model, queries, commands, source adapter and browser editor: `app/lib/ccl/iso27001/`.
- Workspace API: `app/app/api/admin/ccl/iso-27001/workspace/route.ts`.
- Shared response hardening: `app/lib/ccl/approved-response.ts`.
- Packaging: `node scripts/build-iso27001-editor.cjs`.
- Source importer runs ISO packaging after SOC 2 packaging.

The ISO model/editor are scoped adaptations of the SOC 2 implementation, sharing
its rendered shell/CSS. They are not yet a generic shared table-component package;
future common fixes should be reviewed in both editors. ISO domain rules stay
separate. After editing the ISO editor, rerun packaging and commit generated JSON.

## Verification and release

Tests: `test-iso27001-api.cjs`, `test-iso27001-editor.cjs`, and
`test-iso27001-domain.cjs`. Use the same external TypeScript/jsdom test dependencies
and environment variables documented in `soc2-editor.md`.

API and DOM tests mock verified sessions and database storage. Browser layout tests
also use a mocked API. They do not verify production identity or MongoDB operation.
After image publication/deployment, test save/reload, SoA save/history, filters/Reset,
legacy backup import where needed, and denied access with a non-global-admin account.
