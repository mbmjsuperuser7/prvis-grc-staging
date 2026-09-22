# SOC 2 shared catalogue editor

For new pages, follow [PRVIS page design standard](prvis-page-design-standard.md).
It records the settled visual and interaction choices; this document describes the SOC 2 implementation.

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
  filters, widths and layout in server-side preferences scoped to the verified staff identity.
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

The current editor never reads or writes localStorage, sessionStorage, IndexedDB,
or an offline cache. Old browser-only previews from earlier releases remain
untouched, but their reader/import button is removed; this release does not silently
delete potentially unsaved legacy work. Previously exported backups can be uploaded.
The browser transports file text; parsing, migration and validation run on the server.
Imports append server-authored history and never replace history or discussions.

## Server/browser boundary

The browser handles DOM rendering, input capture, focus, selection, column drag
feedback and request transport. Input is text/data, never executable source. Search,
column filtering, option search, natural sorting, counts, mapping promotion/deletion,
bulk commands, typed coercion, import parsing/migration, export formatting and undo
validation execute on the server. History and notification queries execute there too.
Display data necessarily exists temporarily in browser memory/DOM. This is not a
zero-JavaScript page and does not prevent an authorized user saving visible data.
Explicit exports still download files at the user's request.

Preferences live in `ccl_soc2_preferences`, keyed by a SHA-256 of verified issuer
and subject; client-supplied identities are ignored. Revisions prevent competing
tabs overwriting preferences. Search and filter-value inputs debounce at 200 ms;
preference writes debounce at 250 ms and serialize. Stale query responses cannot
replace later results or a cell being edited. No additional client dependency is used.
The served SOC 2 HTML omits the full seed catalogue and workbook; those remain on
the server for initialization and explicit workbook download. CSP permits only the
shipped script hash, denies inline handlers/eval, and restricts connections to self.
Preview redaction excludes private custom fields and internal comments on the server.
This remains a staff preview, not an external auditor authorization mechanism.

Ctrl+Shift+L reveals/hides filter controls; Alt+Down opens a focused column filter;
F2 edits the focused cell. Ctrl/Cmd+Z outside form fields requests undo of the last
saved batch. The server checks ownership and later field changes before undoing;
inside input fields the browser's native text undo is preserved. Browser-reserved
shortcuts may take priority. Persistent history provides older-value restoration.

## Build and validation

Edit `app/lib/ccl/soc2/editor.js` and `editor.css`, then run
`node scripts/build-soc2-editor.cjs`. The source importer calls this builder after
catalogue import. Definition data and embedded source workbook are preserved.

Test commands (install test-only dependencies outside the app if necessary):

```sh
npm install --prefix /tmp/prvis-ccl-tests jsdom@26.1.0 typescript@5.4.5
JSDOM_MODULE=/tmp/prvis-ccl-tests/node_modules/jsdom TYPESCRIPT_MODULE=/tmp/prvis-ccl-tests/node_modules/typescript node scripts/test-soc2-editor.cjs
TYPESCRIPT_MODULE=/tmp/prvis-ccl-tests/node_modules/typescript node scripts/test-soc2-api.cjs
TYPESCRIPT_MODULE=/tmp/prvis-ccl-tests/node_modules/typescript node scripts/test-soc2-server.cjs
```

The editor tests run the actual generated document in a DOM runtime with a
real API route with mocked verified claims and MongoDB collections. API tests execute the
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
