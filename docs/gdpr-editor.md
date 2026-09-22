# GDPR editor and client execution inventory

Decision and review date: 2026-09-22. Next inventory review due: 2026-10-22.
Page: `/admin/ccl/gdpr`. Shared staff catalogue, separate from tenant projects.

## Style

The SOC 2 approved HTML/CSS shell supplies the typography, colours, spacing,
sidebar, context rail, table, toolbar and responsive behaviour. The GDPR builder
preserves that CSS byte-for-byte. Table interactions follow the SOC 2 reference:
ID/Description headings; click or Enter/F2 to edit; no pencil; hover/focus filter
icon beside the heading; nonmodal checkbox/condition filter; adjustable columns;
custom typed columns; pin/reorder/hide; one native table scroll container; saved
views; delete/restore; Reset tooltip; history with old/new values; comments;
auditor preview; Ctrl/Cmd+Z saved-change undo and Ctrl/Cmd+Shift+L filter visibility.

Ordinary cell edits save on Enter/blur or dropdown change. Escape cancels an
unsaved edit. Multi-field applicability decisions use a coherent Save form so the
required rationale can be submitted with the decision. Invalid or conflicted
saves retain the unsaved input; permission loss locks editing. Save success is
shown only after the server confirms persistence.

## Decomposition and preservation

The source catalogue has 156 uniquely identified and distinctly worded tasks,
188 source requirements, 99 article treatments and 245 links. Every task has one
primary requirement; supporting links remain separate. Acceptance criteria,
task boundaries, triggers, controller/processor responsibilities, scope,
source references, ISO cross-references and the source workbook are preserved.
All 29 retired combined tasks retain their replacement IDs.

Article disposition distinguishes operational, contextual and institutional/legal
material. Definition references cannot be primary task obligations. Articles and
source requirements are separate record types with immutable internal links;
editing a displayed code does not break those links. Controls and Requirements
show the same source requirement records. Article rollups are computed from live
requirement relationships; they count tasks, not completed articles.

Structural checks confirm references resolve, IDs/descriptions are unique,
replacement tasks exist and the current decomposition survives the upgrade.
They do not certify legal completeness or detect a semantically unrelated free
text edit. Customer jurisdiction and applicability still require review. A future
semantic review workflow must distinguish wording improvements from unrelated
task content without automatically declaring every edit invalid.

## Persistence and security

The API `/api/admin/ccl/gdpr/workspace` requires verified realm `global_admin`
access before database reads or writes. PRVIS/tenant administration alone is
insufficient. UI permission state is derived from the API. MongoDB system
collections `ccl_gdpr_workspaces` and `ccl_gdpr_preferences` hold shared values and
per-identity views respectively. They do not change customer project records.

Mutations require same-origin JSON plus the framework request header; body size
is capped. Fields, enums, mappings, dates and typed values are validated on the
server. Optimistic revision checks prevent lost updates. Database replacement
persists values and attributed old/new history together. History authors come
from the verified session, never the import. Undo checks authorship and intervening
changes. Imported history does not replace server history.

Responses are private/no-store. The HTML contains only minimal metadata and type
options, not the source task catalogue or embedded workbook. The workbook downloads
through the guarded route. A matching script hash supplies the Content Security
Policy; inline event handlers, eval, external scripts and framing by other origins
are disallowed. Auditor preview is a read-only rendering mode, not an access grant;
private comments, private custom fields, history and legacy archives are excluded.

## Previous browser records

Existing localStorage is neither read nor erased by the new editor. Existing
version-1 backups for either approved GDPR fingerprint may be explicitly imported.
The complete old backup is retained as labelled, unverified historical material
under Previous records and in subsequent server backups. This preserves comments,
old history, custom notes and records of retired combined tasks.

Only matching current task IDs receive execution values. Retired completion and
applicability are never copied to replacements. Legacy Completed becomes In
progress with an explicit previous-status note, requiring evidence review before
Implemented. Current applicability rationale and review dates are retained and
validated. An incompatible backup fails atomically. Keep the original backup;
there is no automatic migration of another user's browser records.

## Client execution inventory

| Browser operation | Why it remains | Server authority / review action |
| --- | --- | --- |
| DOM rendering, escaping, labels and theme | Display authorised API results | Server selects/filters permitted data; consider server-rendered fragments if they reduce exposure without losing table usability |
| Input, focus, keyboard and mouse events | Capture local interaction | No business validation or permission decisions in event handlers |
| Draft selection, drag sizing and column layout | Immediate visual feedback | Server validates and stores preferences; consider more server-supplied presentation metadata |
| Mapping/detail forms and dropdown labels | Present the current authorised values | Server checks complete mappings, applicability and typed values |
| Search debounce and filter option checkboxes | Avoid requests per keystroke and capture choices | Actual data search/filter/sort and option matching run on the server |
| Upload file reading and request serialisation | Transport explicitly chosen backup/team files | JSON parsing, migration and validation run on the server |
| Download object URLs | Deliver returned export bytes | CSV/backup generation and formula neutralisation run on the server |
| Date formatting and short display strings | User-facing presentation | Timestamps and actor identity originate on the server |
| Temporary workspace/projection in memory | Render and edit authorised records | No localStorage persistence; review field-level response minimisation monthly |

Review at least monthly, next due 2026-10-22, and after client execution changes.
Record the reviewer, files, remaining operations, security impact, server-migration
candidates and decisions. This document sets the review requirement; it does not
claim that a new GDPR-specific scheduled automation was created.

## Verification and limits

Automated checks exercise the actual API with mocked verified-session and database
dependencies, model validation, source decomposition, migration isolation, shipped
editor DOM interactions, response metadata/CSP/workbook contracts and the restricted
design guide. Chromium checks desktop/mobile rendering, hover-only filters,
applicability view, runtime errors and page overflow.

These checks are not a production login/database test or an independent legal
review. GitHub builds and production deployment are separate gates. CSS is shared
at packaging time; framework editor modules remain separate implementations and
must be checked together when changing the common interaction contract.
