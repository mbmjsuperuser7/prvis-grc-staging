# SOC 2 client execution inventory and recurring review

## Policy and scope
Minimize avoidable security exposure while preserving required usability and accessibility.
Keep an explicit inventory of browser execution and reevaluate server-side alternatives at
least monthly, and when a change adds browser code, dependencies, storage or data exposure.
A server-side move must preserve independent authorization, validation and safe output handling.
Less JavaScript alone is not proof of lower risk.

Scope: /admin/ccl/soc2 and /api/admin/ccl/soc2/workspace only.
Baseline inspected: edf007548519aae3cf6d07cab61b6a4ea06b2215, 2026-09-22.
This is a source inventory, not a penetration test or formal SOC 2 attestation.
Live authenticated/browser/network verification remains pending.

## Browser execution baseline
All functions below are in app/lib/ccl/soc2/editor.js unless otherwise stated.

| Responsibility actually in browser | Functions / evidence | Data present | Why retained / next evaluation |
| --- | --- | --- | --- |
| Table and dialog HTML construction, escaping and DOM insertion | paint, show, input, details, historyHtml/loadHistory, commentsHtml, renderScope | Returned rows, field values, comments/history requested for display | Candidate for server-rendered fragments; evaluate contextual escaping and innerHTML sinks before migration |
| Display definitions and label resolution | taskSpecs, reqSpecs, mapSpecs, customSpecs, labelValue | Column metadata, team names, requirement codes | Some definitions duplicate server metadata; consolidate and consider returning all display labels from server |
| Cell entry, draft comparison, commit/cancel and focus | editCell, readInput, activeCell | Unsaved input and old displayed value in memory | Events/focus must stay local; compare/format only, no authoritative validation |
| Selection, form assembly, mapping form controls, bulk UI | mappingDialog, bulkDialog, teamDialog, memberForm, columnForm | Selected IDs, field inputs and draft form data | Retain event handling; server validates operations. Review any new transformations |
| Filters UI and selected checkboxes | filterDialog, positionFilter, closeFilter | Server-returned options and selected values | Query execution is server-side; dropdown placement and checkbox state remain local |
| Layout, column configuration, navigation and theme | resize, applyWidths, fit, manageColumns, route, applyTheme | Widths, pinned columns, transient layout choices | Pointer feedback/CSS stay local; layout persistence is server-side. Review duplicate sorting of configuration UI |
| View draft assembly and saved-view selection | settings, persistView, fillViews, savedViews handlers | In-memory view preferences and search text | Server validates and stores per identity; client assembles/chooses draft settings |
| API transport, scheduling and response application | request, reload, render, mutate, accept, querySequence | API responses, current workspace and projection, actor, permission hints | Required transport; permission hints only control UI, never authorize a write |
| Keyboard shortcuts and undo request | keydown listeners, toast | Focus, key events, server-issued undo batch ID | Server determines whether undo is permitted; native text undo retained inside input fields |
| Import transport and export download | file.text, exportFile, URL.createObjectURL | Uploaded file text temporarily; exported Blob temporarily | JSON parsing/migration and export generation are server-side. Consider streaming/form upload for larger files |
| Notification UI and read-marker assembly | notifications, commentDisplay | Displayed messages, read IDs and transient comment cache | Message selection is server-side; read-marker preferences persist on server |

Browser data is not limited to the visible cells: response() currently returns a workspace
display snapshot (including task/requirement arrays) alongside a grid projection.
History/comments are fetched separately. Review reducing payloads to the current view and
fetching details on demand; measure usability and latency before changing this.
Permission locks cannot erase data already received by an authorized browser.

## Storage, dependencies and execution controls
- Current editor does not read/write localStorage, sessionStorage, IndexedDB or offline caches.
- Old browser-only previews from earlier releases are untouched, not automatically purged.
  Define a deliberate migration/cleanup policy before deleting potentially unsaved data.
- In-memory state and the DOM necessarily hold display data and unsaved inputs.
- Explicit exports download files at the user's request; they are not automatic persistence.
- Page code uses native browser APIs; no new client framework/dependency was added for this editor.
- The served response omits the seed catalogue and embedded workbook and adds a script-hash CSP.
  See app/lib/ccl/approved-response.ts. Inline styles remain allowed for the existing UI;
  inline script event attributes and dynamic code evaluation are not permitted by the policy.
- Inspect both source and actual HTTP headers/scripts each review; do not infer runtime
  enforcement solely from source or claim that CSP eliminates all XSS risk.
- Same-origin API calls use credentials and a custom header. No user input is intentionally
  passed to eval, Function, a shell or another code interpreter.

## Server responsibilities and review evidence
- workspace/route.ts: verified-session/global_admin gate before database access, origin/header
  checks, size limits, query/action routing, preference identity, exports and atomic writes.
- query.cjs: search/filter/sort, option queries, counts, view validation and CSV formatting.
- commands.cjs: cell/mapping/delete/bulk interpretation, typed coercion, import parsing,
  migration and actor/later-change checks for undo.
- model.cjs: full resulting-state validation and server-authored appended history.
- Private/no-store HTTP responses and preview redaction must be checked alongside authorization.
- Existing source-level/DOM tests mock identity verification and database operations; passing
  tests do not establish live session correctness, deployment correctness or absence of defects.

## Review process
1. Record date, reviewed commit, previous review reference, reviewer and evidence available.
2. Inspect the served entry points and transitive client assets; compare all inventory rows,
   dependencies, DOM sinks, storage mechanisms, API requests and data payloads with baseline.
3. For each item record: purpose, data sensitivity, risk/evidence, server-side feasibility,
   proposed keep/move/remove/simplify decision, security benefit, performance/accessibility
   tradeoff, priority, owner and target date (unassigned if not agreed).
4. Recheck that direct API calls cannot bypass permissions, validation or audit integrity.
   Inspect session loss, races, stale responses, imports/exports and private preview data.
5. Report both changes and no-change findings. Clearly label untested concerns and blockers.
   Code review does not authorize automatic production changes.
6. Update this inventory when an implementation change is approved and made. Preserve dated
   review reports under docs/security-reviews/soc2/ when reviews are committed.

Monthly read-only review scheduled for the first day of each month, morning Asia/Kolkata,
starting 2026-10-01. Findings are delivered in the originating conversation. The scheduled
review does not autonomously change code or deploy. Automation access failures must be
reported rather than counted as a completed review.
