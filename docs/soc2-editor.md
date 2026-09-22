# SOC 2 shared catalogue editor

The SOC 2 staff page at `/admin/ccl/soc2` now edits a shared master catalogue.
It uses the existing verified-session and `global_admin` gate. It does not grant
customer or auditor accounts access to staff data or change customer projects.

## User behaviour

- Click a cell to edit; there are no pencil icons. Enter saves, Escape cancels,
  and Tab saves and moves focus. Shift+Enter inserts a newline in text cells.
- Task definitions, requirement labels/codes, mappings, execution fields, scope
  and custom fields are editable. Stable internal IDs and calculated task counts
  are not editable. Mapping changes recalculate active task counts. Moving a
  primary requirement also updates the task category and group.
- All four grids support per-column conditions, sorting, keyboard/pointer width
  adjustment, column visibility, ordering and pinning. Views retain search,
  filters, widths and layout in the signed-in staff member's browser.
- Search covers displayed and hidden fields, custom values and task discussions.
  Auditor preview excludes private custom fields and internal discussions from
  search and export. Source-workbook download remains the original approved
  workbook; Export results downloads the current filtered/visible grid as CSV.
- Custom columns support text, number, date, dropdown, person and checkbox.
  A column has a description and auditor-preview visibility. Field type cannot
  change after creation; add a new typed column when needed.
- Select task rows for bulk owner/status/date/applicability/evidence edits.
  The server validates the full resulting batch before saving it atomically.
- Delete moves tasks or unreferenced requirements to Deleted rows. Restore keeps
  prior values and mappings. Removing a supporting mapping removes that link;
  deleting a primary mapping deletes its task, as stated in the confirmation.
- Task and requirement Details expose history. Scope has a History button.
  Each change records server time, verified actor, field, previous value and new
  value. Restore adds a new entry; it never rewrites earlier history. Undo is
  available for the last successful field-change batch.
- Task discussions support explicit mentions, internal/auditor visibility and
  an in-app comment inbox for linked team identities and task owners. No email,
  Slack or Teams messages are sent. New shared data is loaded on page load or
  Reload; this is not a real-time subscription.
- Auditor preview is a read-only staff preview, not an external sharing grant.
  Connecting this catalogue to customer project/audit access remains separate.

## Persistence and integrity

`prvis_system.ccl_soc2_workspaces` stores the staff master under the fixed key
`soc2-staff-catalogue-v2`, initialized once from the shipped SOC 2 catalogue.
The API does not accept an organisation ID, actor or writable history from a
client. GET and POST authorize before accessing the database. Responses are
private/no-store. POST checks the configured public origin, a custom header,
JSON content type, a streamed 4 MiB limit and the entire proposed state.

The workspace and appended history are replaced together using a revision
condition. A concurrent save returns 409 without overwriting current data.
The UI retains failed inline input, reports the failure and requires a reload
before retrying a stale revision. History is never truncated. A 12 MiB workspace
limit rejects further writes explicitly; very long-lived large catalogues will
need a separately paginated audit-event collection before reaching this limit.

Previous browser-only previews remain untouched. Previous browser data can be
exported or explicitly imported into the shared catalogue. Backups import values
and append genuine server-authored changes; imported history and comments never
replace server history/discussions. Imports affect all staff catalogue users.

## Build and validation

Edit `app/lib/ccl/soc2/editor.js` and `editor.css`, then run
`node scripts/build-soc2-editor.cjs`. The source importer calls this builder after
catalogue import. Definition data and embedded source workbook are preserved.

Test commands (install test-only dependencies outside the app if necessary):

```sh
npm install --prefix /tmp/prvis-ccl-tests jsdom@26.1.0 typescript@5.4.5
JSDOM_MODULE=/tmp/prvis-ccl-tests/node_modules/jsdom node scripts/test-soc2-editor.cjs
TYPESCRIPT_MODULE=/tmp/prvis-ccl-tests/node_modules/typescript node scripts/test-soc2-api.cjs
```

The editor tests run the actual generated document in a DOM runtime with a
mocked API backed by the real validation/mutation model. API tests execute the
actual route with mocked session verification, role gate and MongoDB operations.
They cover input validation, attribution, restore, all-or-nothing batches,
conflicts, permissions, CSRF-origin checks, failure reporting and size limits.
They do not substitute for live MongoDB or visual browser acceptance. The cloud
browser could not access the local preview during this implementation.

After the GitHub image build and VM deployment: open SOC 2 as a global admin,
edit a field, reload in a second authorized session, inspect and restore history,
try a stale concurrent edit, and check table scrolling in both themes. Confirm
that a customer/auditor account cannot open the staff API. No database migration
or manual seed command is required.
