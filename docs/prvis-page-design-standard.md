# PRVIS page design standard — SOC 2 reference

Version 1.2 · Decision record: 2026-09-22
Reference page: https://grc.prvis.com/admin/ccl/soc2
Restricted GRC page: https://grc.prvis.com/global-admin/design-standard
Access: verified `global_admin` accounts only; PRVIS admin and tenant admin roles do not grant access.
Implementation baseline: `edf007548519aae3cf6d07cab61b6a4ea06b2215`

## 1. Purpose and precedence

Decision confirmed 2026-09-22: this is the default style for **all PRVIS GRC web
pages**, including pages outside the control library. Apply it to every new page
and whenever an existing page is enhanced. This does not mean unrelated existing
pages have already been migrated.

Use this document as the default specification when building subsequent PRVIS GRC
pages. Reuse the SOC 2 visual shell and interaction patterns; adapt page content,
fields and permissions to the destination module. Do not reopen settled choices or
redesign the shell for each new page. Ask only about a genuinely new business or
access decision that cannot be resolved from the page requirements.

This standard consolidates the conversation decisions and checks them against the
SOC 2 implementation. It does not claim that every implemented feature has received
individual visual approval. Later explicit user instructions take precedence.

Status terminology:
- **Decision:** explicitly requested or accepted in the conversation; carry forward.
- **Reference:** implementation detail measured from the current source; reuse as a
  starting point, not as a claim of independent user approval or accessibility certification.
- **Pending/proposed:** not a settled design requirement or not verified live.

The user has explicitly confirmed that **saving works and Reset works**. Other
runtime/visual checks must not be labelled user-verified merely because automated
tests or the image build passed.

## 2. Design principles

- Keep the page compact, readable and consistent with SOC 2. The table is the main
  working area, with contextual guidance nearby and controls at the point of use.
- Use familiar, visible language and compact controls. Avoid decorative edit icons
  in every cell and unnecessarily large headings/buttons.
- Preserve existing navigation, page context and layout. Adapt the reference to a
  module rather than changing unrelated pages or their business workflows.
- Use PRVIS styling. Vanta informed editing ergonomics; Excel informed column
  filtering and shortcuts. Neither is a requirement to copy another product exactly.
- Make normal operations quick; make destructive actions recoverable where the
  data model supports it. Show errors and unsaved states honestly.
- Security enforcement belongs on the server. Browser permissions are display hints.

## 3. Shell and page hierarchy

Reference desktop layout has three regions beneath a reserved top header:

| Region | Contents and behaviour |
| --- | --- |
| Top header | Navigation toggle, PRVIS brand and light/dark theme controls; remains at top |
| Left navigation | Workspace identity, platform navigation, expandable Control Library tree, frameworks, other administration links and user/workspace footer |
| Central workspace | Context label, page title and short explanation, tabs, save state, compact counts, search/filter strip, table and contextual footer |
| Right context rail | Relevant governance, traceability, scope and source guidance; informational rather than a second working form |

Central content order for a catalogue page:
1. Context label and page title, with a compact framework/report indicator if relevant.
2. One short description of the page's purpose.
3. Tabs for distinct views of the same domain.
4. Save/load status and compact record/requirement counts.
5. Global search, applicable category/type selectors and Reset.
6. Table panel: record count and utility actions, then selection/view tools,
   active filter summaries, headings and rows.
7. Short scope/data-ownership explanation where needed.

SOC 2 uses **Tasks / Requirements / Mappings / Scope & applicability**. Reuse the
style of these tabs; use only tabs that make sense for another module. Requirements
and traceability remain accessible alongside tasks. Do not replace requirement
statements with tasks or imply that one task establishes completion of a criterion.

Use real application URLs and accurate active navigation. No offline `.html` links
or decorative links that pretend to work. Collapsing navigation returns space to
central content. Keep the right rail useful and avoid squeezing the table merely
to preserve it at smaller widths.

## 4. Visual reference values

These are the final relevant reference values in the current stylesheet cascade,
not the earlier overridden values in the generated HTML. Use named tokens and
scoped styles when implementing a reusable page; do not copy the accumulated
legacy overrides as a new shared CSS architecture.

### Colours and themes

| Token | Dark | Light | Purpose |
| --- | --- | --- | --- |
| `--bg` | `#090b0c` | `#f7f9fa` | Page/header/rail background |
| `--panel` | `#0f1113` | `#ffffff` | Table, form and dialog surfaces |
| `--line` | `#1c2023` | `#e0e5e9` | Quiet separators and borders |
| `--text` | `#e5ebee` | `#18232c` | Main text |
| `--muted` | `#89939e` | `#62717f` | Secondary guidance and labels |
| `--accent` | `#22c4f5` | `#007fa7` | Links, interaction and focus accents |
| `--soft` | `#10252d` | `#e7f3f7` | Selected/hover/edit emphasis |
| `--hover` | `#131a1e` | `#f0f6f8` | Subtle interactive surface |
| `--warn` | `#f4c542` | `#946a00` | Warning/report indicator |

The present SOC 2 reference uses cyan/teal accents; these values document what is
actually shipped. They are not permission to recolour unrelated approved pages.
Theme controls use moon/sun icons with accessible names and selected state, rather
than large text-labelled buttons. Theme preference is saved on the server.

### Typography, spacing and geometry

| Element | Reference |
| --- | --- |
| Body | Segoe UI, Inter, Arial, sans-serif; 13px; line-height 1.55 |
| Page title | 24px, weight 500; 23px at narrow breakpoint |
| Context label | 10px, uppercase, weight 700, letter-spacing .14em |
| Subtitle | 12px; muted |
| Tabs | 12px; quiet baseline with thin active underline |
| Main table cells | 12px, line-height 1.55; approximately 13px × 14px padding |
| Column labels | 11px buttons within compact uppercase heading cells |
| Counts | 14px numbers, 11px descriptive labels; no large dashboard cards |
| Save-state text | 10px, positioned above table controls |
| Normal compact buttons | 11px, approximately 6px × 9px padding, 5px radius |
| Table utility buttons | 10px, approximately 5px × 7px padding |
| Inputs/selects | 12px, approximately 7px × 9px padding, 6px radius |
| Desktop header | 76px high; narrow layout 64px |
| Wide desktop side regions | 244px each; centre padding 24px × 36px |
| Table panel | 9px radius, thin border, no heavy shadow |
| Right-side details drawer | Up to 850px or 95vw; full viewport height |
| Filter dropdown | 300px wide, viewport-constrained; 14px inner padding, 8px radius |

Use these values to achieve consistency, not to defeat browser zoom or text-size
preferences. Maintain visible focus and readable contrast. Verify both themes;
small reference labels are not evidence of a completed accessibility audit.

## 5. Table structure and terminology

**Decisions:**
- Use **ID** (uppercase) for the task identifier heading in every framework, including task-mapping views and results exports.
- Use **Description** instead of **Task** as the descriptive column heading.
- Keep the domain term **task** in navigation, counts and explanations where that
  is the actual entity. Do not introduce “work item” as a replacement term.
- Columns are resizable; additional custom columns can be added.
- Rows are deletable with appropriate safeguards and recovery.
- Every authorized business field is searchable, including hidden custom columns.
- Meaningful business fields are editable by authorized users. Internal immutable
  identifiers and calculated counts are exceptions; do not imply they are editable.

Default SOC 2 visible business columns: ID, Description, Requirement, Supporting
requirements, Type, Responsible role, Owner, Start date, End date, Status and Notes.
Other fields can be exposed through Columns. The left selection column and right
row actions serve the grid rather than becoming editable business fields.

Reference initial widths: ID 115px (120px in mappings), Description 340px,
Requirement 155px, Supporting requirements 240px, Type 145px, Responsible role
190px, Owner 180px, dates 150px, Status 165px and custom columns 200px. Requirements
use code 150px and label 300px. These are defaults, not fixed constraints.

Width dragging uses a narrow edge handle; keyboard adjustment is available.
Reference business-column limits are 100–900px, with 20px keyboard increments.
Selection is 44px and actions 155px. Column pinning, hiding and reordering are
available through Columns. Saved views retain configuration and filters per user.

Wrap long descriptions and preserve meaningful line breaks. Keep headers sticky
within table scrolling. Pinned cells use the panel background and correct stacking
so text never bleeds through while scrolling.

**One horizontal scrollbar for the data table.** The duplicate bottom bars were
rejected. The surrounding page must not develop a second horizontal scrollbar from
uncontained table width. A vertical scrollbar is a separate, legitimate control.

## 6. Editing, saving and permissions

### Inline edit pattern

Hover or focus provides a subtle cell highlight. Click, Enter or F2 opens the
editor inside the cell. **No pen or pencil icon** is required to discover editing.
Select an appropriate input type for the data: text, multiline text, date, number,
select/person, checkbox or URL. Derived fields stay visibly read-only.

| Action | Expected result |
| --- | --- |
| Change a dropdown/status selection | Save immediately |
| Enter in a text cell | Commit/save |
| Tab / Shift+Tab | Commit, then move focus to the next/previous editable cell |
| Leave the edited text cell | Commit/save |
| Escape | Cancel uncommitted cell input |
| Shift+Enter in multiline text | Insert a newline |

Show **Saving…**, a confirmed **Saved** state, or **Not saved** with an actionable
reason. Never report success before server acknowledgement. No separate page-wide
Save/Cancel is required for routine cell edits. Multi-field dialogs such as scope,
mappings, team or bulk edits may retain explicit Save/Apply and dismissal controls;
these operations submit a coherent group of inputs.

Preserve correctable drafts on validation/network/conflict errors. A stale revision
must not silently overwrite another user's change. If authentication/authorization
is lost, stop editing, remove mutation affordances and explain sign-in or permission
requirements distinctly. Do not continually invite a user to edit and then reject
all their changes. Server checks remain mandatory even when the UI is read-only.

The user confirmed saving works after the changes. That confirmation does not
identify the original session/permission failure's exact cause.

### Roles are module-specific

SOC 2 here is a **PRVIS staff master catalogue**, currently restricted to
`global_admin`. It is not a tenant/customer project. Reuse the permission-aware
interaction pattern elsewhere, **not this role or shared collection indiscriminately**.
Customer pages must enforce their own tenant, project, role and framework scope.

## 7. Search and column filters

### Global search

Search across all authorized business fields, including hidden/custom fields and
relevant discussion text. Hidden-for-layout does not mean excluded from search;
hidden-for-permission must remain inaccessible. Keep a visible search field above
the table with a descriptive placeholder. Search is server-side, with a short input
delay to avoid issuing a request for every keystroke (reference: 200ms).

### Per-column filter

Final conversation decision:
- The filter trigger sits **immediately beside the column heading text on the same
  line**, not beneath the text or pushed to the far edge of a wide column.
- Hide the lens icon until the heading is hovered or keyboard-focused. Reserve its
  space so the heading does not shift. Do not permanently display the icon simply
  because a filter is active; active filter summaries show that state separately.
- Keep the trigger visible while its dropdown is open. Touch interfaces need a
  visible/tappable fallback; there is no mouse hover there.
- Clicking opens a compact dropdown attached to that trigger. It filters the
  **existing table**. Do not open a separate browser window or full-height filter
  dialog/drawer.

“Beside the heading” refers to the trigger. The dropdown itself may open below it
and reposition within the viewport; it must not be clipped by table overflow.

Dropdown features: searchable values, checkboxes, Select all shown, blank values,
optional conditions, Apply, Clear filter and Cancel. Conditions include contains,
equals, not equal, empty, nonempty, greater/after and less/before. Apply narrows the
same table. Escape/outside interaction dismisses without applying unfinished
choices. Keep keyboard focus usable and restore it to the trigger after closing.

Different column filters combine with AND; selected alternatives inside one column
combine with OR. Selecting no values gives no matching rows. Display active filter
summaries with individual removal actions and an intelligible empty-results state.
Global search, top selectors and column filters apply together.

This is the **agreed Excel-style pattern**, not an exact Vanta visual clone.
The conversation records a Vanta screenshot comparison, but this guide does not
retain the source screenshot and dated source URL. Treat that comparison as
background, not independently reproducible evidence or a claim about current Vanta.
Do not replace our settled pattern without a new request.

### Reset

Keep Reset near the top search/filter controls. Provide hover guidance and an
accessible name explaining its scope. Current tooltip:

> Clear search, category, task type, column filters, sorting and row selection in this tab. Keeps your edits and column layout.

Reset does not erase records, history, cell edits, custom columns, saved views or
column layout. It does not switch from Deleted rows to active rows. Adapt category/
type wording if another page has different selectors. The user confirmed Reset works.

## 8. History, undo and recovery

Change history is an explicit requirement. Each saved field change records the
record/field, verified actor, server timestamp, previous value and new value.
Provide readable old/new values, a searchable history view and an explicit action
to restore a previous value. Restoration appends history rather than rewriting it.

Use Undo for the last supported saved field-change batch. Ctrl/Cmd+Z outside text
entry requests that undo; it must not intercept normal text undo while typing.
The server verifies the actor and refuses to overwrite later changes to affected
fields. Persistent history handles older restorations. Do not describe the current
single-batch undo as unlimited Excel-style multi-step undo/redo.

Task/requirement deletion uses a Deleted rows view and restoration where supported.
Confirm the scope before deletion or bulk deletion. Domain relationships may need
additional rules: removing a supporting mapping removes the link; deleting a primary
mapping archives its task. State those consequences in that module's confirmation.
Do not apply those SOC 2 semantics to unrelated entities without checking their model.

## 9. Customization and collaboration

Use a Columns control for visibility, ordering, pinning, resizing guidance and
custom-column creation. Custom headings are allowed, including multiple notes fields.
Reference custom types: text, number, date, dropdown, person and checkbox. Include
heading, description and appropriate visibility settings. Changing an existing
column's data type requires a deliberate migration or a new column, not silent
reinterpretation of existing data.

Support named per-user saved views for repeated work. Persist preferences on the
server, isolated by verified identity. Selection count accompanies bulk actions;
only explicitly chosen fields are changed by a bulk edit.

Reference details drawer sections are Fields, Discussion and History. Discussion
supports mentions and explicit internal/auditor visibility. Notifications in this
implementation are in-app; do not imply email, Slack or Teams delivery exists.
An auditor preview is read-only and clearly labelled. It is a preview, not a grant
of access, and private data must be excluded on the server.

## 10. Utilities, guidance and keyboard support

Keep primary work near the table and utility actions compact. Differentiate:
- **Source workbook:** original approved workbook.
- **Export results:** currently filtered/visible data, generated on the server.
- **Export backup / Import backup:** shared state transfer with server validation
  and preserved server history; explain shared impact before import.
- **Reload:** retrieve current server state; do not discard an active editor silently.

Use concise hover guidance when an icon or button's effect is not obvious. Provide
accessible names independently of mouse-only tooltips. Visible state should not rely
solely on colour. Use actual date inputs/pickers and preserve keyboard access.

| Shortcut | Meaning / boundary |
| --- | --- |
| Enter / F2 | Edit a focused editable cell |
| Enter while editing | Commit the cell |
| Tab / Shift+Tab | Commit and move focus |
| Escape | Cancel cell edit or close an uncommitted filter |
| Shift+Enter | Newline in multiline text |
| Ctrl+Shift+L | Reveal/hide column filter controls; does not delete filters |
| Alt+Down | Open the focused column's filter outside native form inputs |
| Ctrl/Cmd+Z | Server-validated last-batch undo outside form inputs |
| Left/Right on resize handle | Adjust column width |
| Left/Right/Home/End on tabs | Navigate tabs |

Browser-reserved combinations may take priority. Every operation must also have a
usable pointer/touch control; shortcuts are an enhancement, not the only access path.

## 11. Responsive behaviour

Reference breakpoints:
- At 1400px and below, side widths reduce to roughly 212px left / 210px right and
  central padding reduces. Toolbars wrap without hiding necessary actions.
- At 1100px and below, hide the context rail and return that width to the workspace.
- At 750px and below, use the compact header/navigation treatment and full-width
  central content; search can occupy its own row.
- At 700px and below, history values stack and the table scroll area is limited to
  about 65vh. Keep this editable grid as a table with horizontal scrolling rather
  than silently converting it to unlabeled stacked cells.

Reference viewport fitting reserves room below the table for the footer. Verify
short screens as well as narrow screens, browser zoom, keyboard focus scrolling,
long values, expanded custom columns, dropdown positioning and touch operation.
These are acceptance checks, not a claim that all mobile states have been approved.

## 12. Security and performance boundaries

Browser code is permitted for input events, transient drafts, display construction,
focus, shortcuts, column drag feedback and request transport. Do not describe the
current page as zero-client-code or purely server-rendered HTML.

Server responsibilities: authorization, validation, tenant/record scope where
applicable, query execution, filter/sort/search logic, data coercion and business
rules, imports/exports, persistence, history and undo decisions. Treat client inputs
and client permission hints as untrusted. User-entered text is data, never code.

The current SOC 2 editor does not read/write localStorage, sessionStorage, IndexedDB or offline
caches. Temporary display data remains in memory/DOM; explicit downloads still save
files when requested. Legacy browser-only previews were not silently deleted.

Keep an inventory of actual client execution and review it at least monthly,
including opportunities to remove code or move work server-side. See
[soc2-client-execution-inventory.md](soc2-client-execution-inventory.md).
Record measurable security benefit and latency/accessibility/usability tradeoffs.
Do not introduce a large client library merely to implement a small shortcut or
filter. Avoid duplicate fetches, stale response replacement and embedded workbook
payloads in initial HTML. Avoid claiming fast loading without measurement.

## 13. Superseded choices and proposals not adopted

| Earlier idea or ambiguity | Final disposition |
| --- | --- |
| Two bottom horizontal scrollbars | Rejected; one table scrollbar |
| Pen/pencil edit affordance per field | Rejected; hover/focus plus click/keyboard edit |
| Filter in a separate window/full drawer | Rejected; compact same-table dropdown |
| Trigger beneath heading or far right | Beside heading text, same line |
| Always-visible lens, including active filters | Hidden at rest; hover/focus/open/touch or shortcut exceptions |
| Task number / Task column labels | ID / Description |
| Unexplained Reset | Scoped clearing with tooltip; keep edits/layout |
| Editable appearance despite known lack of permission | Read-only UI plus server enforcement |
| One generic admin error for session expiry and forbidden access | Distinct, actionable error states |
| Exact Vanta appearance | Not promised; use the agreed SOC 2/Excel-style pattern |
| No code whatsoever in browser | Not the current architecture; minimize and inventory justified browser code |
| Server-built HTML for all tables/dialogs | Discussed as a further option, not implemented or required by this standard |
| Unlimited Ctrl+Z / redo | Not implemented; last supported batch plus history |
| External auditor access from preview | Not granted by preview |

## 14. How to build the next page from this standard

Before implementation, fill only the module-specific facts:

| Page brief field | Fill for the next page |
| --- | --- |
| Title, purpose and route | One title, one-sentence purpose, real URL |
| Navigation context | Active section and appropriate parent |
| Data boundary | Staff, tenant, project or other explicit scope |
| Roles/actions | Who may read/edit/delete/export, enforced on server |
| Tabs | Necessary domain views; same tab styling |
| Default columns | ID/Description where applicable; types, widths, derived exceptions |
| Additional fields | Custom/hidden fields and search visibility |
| Relationships | Traceability and delete/restore consequences |
| Right-rail content | Relevant guidance and authoritative sources |
| Special transactions | Only operations requiring multi-field Save/Apply |
| Deviations | Specific reason this module cannot use a reference behaviour |

Then reuse the shell, tokens and table interaction patterns. Separate domain rules
from shared visual components; do not copy SOC 2 datasets, global-admin authorization,
collection names or report-type guidance into another module. Consult
[soc2-editor.md](soc2-editor.md) for implementation locations and build details.
Do not rewrite the existing page merely to apply this documentation.

## 15. Acceptance checklist and delivery record

Before marking a new page ready:
- [ ] Consistent header, navigation, central spacing, tabs, rail and both themes.
- [ ] Correct ID/Description labels and domain-specific wording.
- [ ] Exactly one horizontal table scrollbar; wrapping and sticky/pinned headings work.
- [ ] Hover/focus editing without pencils; suitable inputs and read-only derived fields.
- [ ] Autosave and errors reflect server outcome; reload proves persistence.
- [ ] Permission-denied and expired-session users cannot keep editing.
- [ ] Beside-heading filter triggers hidden at rest; same-table dropdown and search work.
- [ ] Reset tooltip accurately matches behaviour and preserves edits/layout.
- [ ] Column resize/reorder/hide/pin and custom columns work where offered.
- [ ] Search includes authorized hidden fields and excludes unauthorized data.
- [ ] Old/new history, supported undo, conflict handling and recovery behave correctly.
- [ ] Destructive and bulk action scope is clear and enforced server-side.
- [ ] Keyboard, touch, narrow/short screens, long text and browser zoom are checked.
- [ ] Links, exports/imports and relevant loading/empty/error states work.
- [ ] No new persistent browser storage; client inventory updated for added execution.
- [ ] Tests are meaningful for the change; visual/live checks are separately reported.

Each delivery records the commit, direct page link, what changed, what can be tested,
what passed, and what remains pending. Source tests, image publication, deployment
and live verification are different milestones. Do not imply completion of one
from evidence of another.

## 16. Decision history

| Date | Record |
| --- | --- |
| 2026-09-22 | Consolidated conversation choices against SOC 2 baseline edf0075; user confirmed saving and Reset work |
| 2026-09-22 | Adopted this document as the reusable baseline for future page styling and interaction decisions |

Future decisions should amend the relevant section and add a dated entry here.


## 17. Coding decisions and implementation contract

This section makes the existing SOC 2 implementation reusable without confusing its
business rules with a shared component library. A shared table/component package has
not been extracted merely by publishing this guide. The current editor is plain
JavaScript embedded in a generated HTML document served by a Next.js Node route;
React is not required to reproduce its appearance. Do not introduce a framework
upgrade or client grid library solely to copy the styling.

### Source map

| Responsibility | Repository source |
| --- | --- |
| Browser events, rendering, focus, draft handling and transport | `app/lib/ccl/soc2/editor.js` |
| Grid, filter, drawer and responsive styles | `app/lib/ccl/soc2/editor.css` |
| Original page shell and generated editor document | `app/lib/ccl/approved/soc2.json` |
| Assemble the editor into the approved document | `scripts/build-soc2-editor.cjs` |
| Verified session and exact staff-role gate for document/workbook | `app/lib/ccl/serve-approved.ts` |
| Private response headers, CSP and removal of seed/workbook from served HTML | `app/lib/ccl/approved-response.ts` |
| Workspace API authorization, request checks and database coordination | `app/app/api/admin/ccl/soc2/workspace/route.ts` |
| Search, filters, sorting, projection, options, preferences and CSV | `app/lib/ccl/soc2/query.cjs` |
| Translate allowed actions into model changes | `app/lib/ccl/soc2/commands.cjs` |
| State validation, identity invariants, history, restore and undo | `app/lib/ccl/soc2/model.cjs` |
| Detailed maintenance and test commands | `docs/soc2-editor.md` |

### Request and persistence rules

1. Verify the session and required role before reading data or applying commands.
   Derive actor subject/issuer from verified claims. Client-provided actors, roles,
   organisation IDs or history cannot authorize or attribute a write.
2. For the existing SOC 2 POST endpoint, require the configured public Origin,
   `x-prvis-ccl: soc2-editor`, JSON content type and a streamed 4 MiB body limit.
   These request checks supplement authorization; a custom header is not identity.
3. Validate allowed actions, fields, types and the complete proposed state on the
   server. Validate the whole bulk operation before any part is persisted.
4. Require the current workspace revision. Write state and its new history together
   using a revision-conditioned replacement. Return 409 for a stale edit; do not
   silently retry a conflicting mutation with a newer revision.
5. Report validation errors separately from permission/session errors and service
   failures. A 503 or lost response cannot be presented as a successful save.
   Retain correctable drafts and explain how to reload/retry.
6. Keep shared master records separate from per-user preferences. SOC 2 uses
   `prvis_system.ccl_soc2_workspaces`, key `soc2-staff-catalogue-v2`; preferences use
   `ccl_soc2_preferences`, keyed by a hash of verified issuer and subject, with
   independent revision checks. These names and the fixed key are SOC 2-specific.
7. History is appended, including restorations and imports. Do not truncate it to
   make a write fit. The current 12 MiB workspace limit rejects further growth;
   separately paginated audit storage is a future scaling task, not completed work.
8. Use private/no-store responses for protected content. Exclude unauthorized data
   on the server before search, export and display. A hidden column or preview toggle
   is not an access-control boundary.
9. Escape text placed into HTML and keep entered text, search terms, command-like
   strings and imported values as data. Never evaluate them as JavaScript or shell
   commands. The SOC 2 CSP allows its shipped script hash and blocks inline handlers
   and eval; the static guide route blocks all scripts.
10. Generate exports and validate imports server-side. The source workbook remains
    the original; CSV results reflect the current view; a backup is shared state.
    Preserve server history and explain import impact before applying it.

### Browser-state and performance rules

Use transient memory for drafts and display state. Keep durable preferences server-side.
Search and option search use 200ms debounce; preference writes use 250ms debounce
and are serialized. Ignore stale query responses and avoid repainting over active
cell edits. Busy/save guards prevent duplicate submissions. These timings are
reference values, not performance guarantees.

The API currently returns a workspace display snapshot as well as the grid
projection. Thus browser data is broader than the visible rows. Smaller responses,
pagination and on-demand detail retrieval remain candidates for the monthly review.
Changes arrive on load or Reload; no real-time subscription is implemented.

### Security review requirement

The user's OWASP Top 10 and Mobile OWASP Top 10 concern is recorded explicitly:
review applicable risks, minimize unnecessary browser execution/data exposure, and
retain authoritative validation and decisions on the server. This does not mean
all browser JavaScript or ordinary data entry is prohibited. Mobile-specific items
must be assessed for applicability to this browser application; do not claim native
mobile protections or certification from this guide.

At least monthly, record the reviewed commit, browser functions and data exposed,
why each remains local, server-side alternatives, evidence, decision, owner and next
review date. Track security, latency, payload and accessibility consequences. Review
new client execution when introduced as well. See the client execution inventory.
An independent Claude/other-AI SOC 2 code review was discussed; no independent audit
report or formal OWASP compliance result is established by this documentation audit.

## 18. Conversation coverage audit

Audit date: 2026-09-22. Scope: requirements visible in this conversation and the
repository source at `d6e739c3ed35826ad2a7f9a53bc54400453aec77`. Local copies of the
guide, editor JS/CSS, model, commands, query, workspace route and response handler
were checked against GitHub blob hashes before this audit. This establishes source
identity, not deployment identity or comprehensive security verification.

| Conversation requirement / final decision | Guide coverage | Qualification |
| --- | --- | --- |
| Remove the duplicate horizontal scrollbar | §5, §15 | One horizontal grid scrollbar |
| Hover/click editing without pen/pencil | §6 | Keyboard equivalent; immutable/derived exceptions explicit |
| Adjustable column widths | §5, §9 | Pointer and keyboard; defaults recorded |
| Add columns and delete rows | §5, §8–9 | Typed custom fields and recoverable deletion |
| Every field searchable | §7 | Authorized hidden/custom fields included |
| Record changes with old/new values | §8, §17 | Actor/time, append-only restoration |
| Filter the same table, Excel-style | §7 | Compact anchored dropdown, not separate window |
| Icon beside heading, not beneath | §7 | Dropdown placement distinguished from trigger placement |
| Hide lens until hover | §7, §13 | Focus, touch, open and shortcut exceptions documented |
| Explain Reset on hover | §7 | Exact clearing scope; saved data/layout retained |
| Rename Task number / Task | §5 | ID / Description |
| Autosave and undo/save-cancel question | §6, §8 | Implemented interaction described; not unlimited undo |
| Prevent edits when permission is absent | §6, §17 | Server enforcement plus honest UI state |
| Excel shortcuts without slowing load | §10, §17 | No grid dependency; no unmeasured speed claim |
| Minimize client execution and retain server authority | §12, §17 | Actual remaining browser responsibilities listed |
| Record browser code and review at least monthly | §12, §17 | Inventory and repeatable review record |
| OWASP / Mobile OWASP concerns | §17 | Applicable-risk review requirement; no compliance claim |
| Vanta research/screenshot comparison | §7, §13 | Final choices preserved; original research evidence not archived here |
| Independent AI audit possibility | §17 | Discussed; completion not claimed |
| Saving and Reset confirmed working | §1, §6–7 | User-confirmed; does not verify every other feature |
| Reusable template for future pages | §1–17 | Module brief, source map and acceptance checks |
| Restricted guide in GRC, Global admins only | Header, §19 | Separate route; no PRVIS/tenant admin role substitution |

Documentation conclusion: every explicit style/coding requirement visible in this
conversation has a destination in the guide. References such as “good suggestions”
without their complete original suggestion list cannot establish additional hidden
requirements. Unavailable older messages, source screenshots and unperformed live
checks are not silently treated as verified. Source-derived enhancements such as
pinning, saved views and discussions are implementation references, not separately
proven user approvals of every detail.

## 19. Restricted guide page and maintenance

The guide is served within PRVIS GRC at `/global-admin/design-standard`, requiring
verified `global_admin` plus a nonempty subject. PRVIS admin, tenant admin, org admin
and other roles alone do not qualify. Supporting documents use the same gate.

This reading page deliberately uses static HTML, native links/contents disclosure,
OS-selected light/dark CSS and browser Find/Print, with no page JavaScript. It is not
itself an interactive table showcase or a replacement reference for the SOC 2 theme
switcher, layout and editing behaviour. Protected HTML is imported after the gate,
not published as a public asset. See `docs/design-standard-page.md` for regeneration
and route-test instructions.

When decisions change, update the relevant section, record the change below, and
regenerate `app/lib/design-standard/content.json` using
`scripts/build-design-standard.mjs`. Commit both source and generated content.
Publishing Markdown alone does not update the served page. Push, image build,
server deployment and live verification remain separate milestones.

| Date | Audit amendment |
| --- | --- |
| 2026-09-22 | v1.1: added coding contract, source map, explicit OWASP/independent-review scope, conversation coverage matrix and restricted-page maintenance; narrowed storage and Vanta-evidence claims |


## 20. GDPR adoption and framework boundaries

GDPR adopts the same visual shell, typography, colours, spacing, table toolbar,
inline editing, hover/focus filter buttons beside heading text, one native table
scrolling container, column sizing, saved views, Reset explanation, keyboard
shortcuts and auditable server saves as SOC 2 and ISO 27001. Use **ID** and
**Description** as task headings in every framework.

Preserve framework meaning when applying this style. GDPR retains Tasks, Articles,
Applicability, Controls, Requirements and Task mappings. Its Controls view uses
source requirements; it does not create an ISO-style Annex A control layer. GDPR
applicability retains processing scope, responsible role, trigger, rationale,
boundary and review date. SOC 2 examination types are not added to GDPR.

Reference counts are 156 tasks, 188 source requirements, 99 article treatments,
245 primary/supporting links and 29 retired combined tasks. These counts describe
the approved source catalogue, not universal compliance thresholds. Existing
source catalogue and workbook bytes remain intact. Structural validation is not
proof of legal completeness or semantic relevance after a free-text edit.

Server authority applies to search/filter/sort, validation, permissions, changes,
undo, deletion/restoration, imports/exports and history. Browser code still handles
rendering, input, focus, selection, sizing and requests. Never describe this as
zero client code. Review the execution inventory at least monthly and whenever a
change adds client data processing; record what remains and whether it can move
to the server.

Legacy browser backups require explicit import. Preserve split-task records as
historical material and reassess replacement tasks separately. Do not silently
carry old completion, applicability or unverified history onto replacement tasks.

See [GDPR implementation and execution inventory](gdpr-editor.md) for the detailed
migration, boundaries and verification record.


## 21. Common controls page

The Common Control Library uses the same framework page style with two tabs:
**Common controls** and **Unique controls**. Rows are tasks; do not invent a new
control hierarchy merely to consolidate them. Common rows show framework mappings
and separate original task-number columns for ISO 27001, SOC 2 and GDPR. Unique
rows show one Framework column and one Source column. Both retain ID/Description,
search, filters, editing, history, columns and the common scrolling behaviour.

Source references are derived from stable identities and remain read-only.
Click-through source details retain the original acceptance, scope and evidence.
Changed sources or common definitions require review, without automatically
unmapping wording changes or propagating completion into framework/customer data.
See [Common controls implementation](common-controls.md) for the exhaustive source
partition, review workflow, server responsibilities and monthly client inventory.


## 22. Candidate common-task workflow

The Common controls page now has a third tab, **Candidate common tasks**.
Commonality uses task type plus action, target and expected result. Scope,
populations, frequency and evidence remain implementation parameters.

Server matching proposes candidates with an explanation. Admins can manually add
or edit the structured definition and source mappings, discuss it, and explicitly
approve/reject with a recorded reason. Approval moves the task into Common controls;
the proposal and discussion remain under Reviewed candidates. Previous provisional
static mappings require approval and are preserved in Archived mappings.

Use the same table style. Coupled proposal fields use Save/Cancel in the details
panel. Source references and review-state transitions are derived/controlled;
they cannot be changed by typing a status. Preserve audit history and source
coverage during promotion. See [Candidate matching and approval](candidate-common-tasks.md)
for matching limits, migration rules and the client execution inventory.
