# PRVIS page design standard — SOC 2 reference

Version 1.0 · Decision record: 2026-09-22
Reference page: https://grc.prvis.com/admin/ccl/soc2
Restricted GRC page: https://grc.prvis.com/global-admin/design-standard
Access: verified `global_admin` accounts only; PRVIS admin and tenant admin roles do not grant access.
Implementation baseline: `edf007548519aae3cf6d07cab61b6a4ea06b2215`

## 1. Purpose and precedence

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
- Use **Id** instead of **Task number** as the column heading.
- Use **Description** instead of **Task** as the descriptive column heading.
- Keep the domain term **task** in navigation, counts and explanations where that
  is the actual entity. Do not introduce “work item” as a replacement term.
- Columns are resizable; additional custom columns can be added.
- Rows are deletable with appropriate safeguards and recovery.
- Every authorized business field is searchable, including hidden custom columns.
- Meaningful business fields are editable by authorized users. Internal immutable
  identifiers and calculated counts are exceptions; do not imply they are editable.

Default SOC 2 visible business columns: Id, Description, Requirement, Supporting
requirements, Type, Responsible role, Owner, Start date, End date, Status and Notes.
Other fields can be exposed through Columns. The left selection column and right
row actions serve the grid rather than becoming editable business fields.

Reference initial widths: Id 115px (120px in mappings), Description 340px,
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

This is the **agreed Excel-style pattern**, not an exact Vanta visual clone. The
Vanta screenshot inspected in the conversation showed a separate filter bar above
the table. Do not replace our settled pattern with that layout without a new request.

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

Current pages do not read/write localStorage, sessionStorage, IndexedDB or offline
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
| Task number / Task column labels | Id / Description |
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
| Default columns | Id/Description where applicable; types, widths, derived exceptions |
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
- [ ] Correct Id/Description labels and domain-specific wording.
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
