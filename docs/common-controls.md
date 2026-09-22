# Common controls — implementation and mapping decisions

Current workflow update: [Candidate matching and approval](candidate-common-tasks.md)
supersedes the initial static grouping and two-tab description below. The page now
has three tabs; the former 50 groups are unapproved candidates. The historical
implementation notes below explain their origin, not current approval status.

Decision date: 2026-09-22. Page: `/admin/ccl/common`.
Verified global administrators only. This is a staff CCL page, not a tenant page.

## Layout and source columns

Use the SOC 2/ISO 27001/GDPR visual and interaction standard. Two tabs:

| Tab | Initial columns |
| --- | --- |
| Common controls | ID, Description, Framework mappings, ISO 27001 source, SOC 2 source, GDPR source, Mapping review, Type, Owner, Start date, End date, Status, Notes |
| Unique controls | ID, Description, Framework, Source, Mapping review, Type, Owner, Start date, End date, Status, Notes |

Additional source criteria, mapping rationale, responsibility, evidence, triggers,
applicability and custom fields can be shown through Columns. Search includes
hidden source criteria, source numbers and custom fields. Framework filtering
operates on memberships, not a text guess. The unique tab covers all three
frameworks in one table and can be filtered by Framework.

A source reference displays the original framework task number. It does not
substitute an internal ID or the common task ID. For example, the access-grant
common task maps ISO Task20, SOC 2 Task59 and GDPR Task145, even though GDPR's
internal stable ID is Task20. Details → Source tasks opens each exact source task
in its framework page, including its completion criteria and scope.

The shared shell preserves typography, colours, spacing, navigation, hover/focus
filters beside headings, inline editing without pencils, adjustable columns,
custom typed columns, one native table scrollbar, saved views, Reset guidance,
soft deletion/restoration, comments, audit history and keyboard shortcuts.

## Consolidation method and coverage

The approved baseline contains 495 source tasks: 157 ISO 27001, 182 SOC 2 and 156
GDPR. Fifty explicit common groups consume 113 source tasks; the remaining 382
appear individually in Unique controls. Every source task appears exactly once
across both tabs, including deleted common rows in the archive.

Mappings are explicit stable framework/task-ID pairs maintained in
`app/lib/ccl/common/groups.json`. No fuzzy title matching, task-number coincidence
or inferred legal equivalence creates a mapping. The initial comparison reviewed
action/outcome and acceptance criteria. Existing GDPR reuse of twelve ISO task
identities is retained with GDPR's own display numbers and requirements.

Common means a reusable implementation outcome with **all** attached source
conditions retained. It does not mean equal legal requirements, automatic SoA
coverage, or one framework completion assertion satisfying another. A source with
broader acceptance criteria retains those extra checks. Framework applicability,
GDPR scope and SOC 2 Type I/II evidence conditions stay visible separately.

Unique means no common mapping has been established across these three supported
frameworks. It does not prove the task has no equivalent in any other framework.
Related tasks with materially different outputs remain separate, such as secret
issuance/reset versus workload-secret management, service descriptions, ISO ISMS
scope/SoA decisions and GDPR institutional/conditional obligations.

This is an implementation mapping review against PRVIS-authored source catalogues,
not a licensed-source/legal certification. Mapping membership is structural and
cannot be altered by typing an arbitrary Source cell. A mapping-set update must
pass the complete partition and criteria review checks before publication.

## Source authority and change review

The server reads the current ISO/SOC 2/GDPR workspace definitions, falling back to
the approved seed only where a framework workspace has never been saved. It does
not copy source owner, execution status, private custom fields or discussions.
Common values live in `ccl_common_workspaces`; per-identity views live in
`ccl_common_preferences`. Current source definitions are attached to responses,
not stored as a second source master inside the common workspace.

Each common/unique row stores the source signatures used in its last mapping
review. Changes to source text, requirements, acceptance, boundaries, evidence or
other authored source fields produce **Review required**. A deleted source gives
**Source unavailable**. Changes to the common description, completion criteria,
applicability, trigger or mapping rationale also require review. This detects a
change; it does not claim that every wording improvement is semantically invalid.

Details → Source tasks and mapping review shows the actual source content. The
administrator records a review rationale. The server checks both the common
workspace revision and current source signatures before recording the review,
actor, time and old/new values. Unavailable source tasks cannot be approved.
A changed mapping cannot newly be marked Implemented before review. Existing
status is retained with the review flag and does not silently certify anything.

Common edits never rewrite framework tasks. Completion never propagates to
source frameworks or customer projects. Deleting a common row retains its sources
and history in Deleted rows; it never deletes a framework task. Source references
are derived and read-only; authored descriptions and other ordinary fields retain
the normal edit workflow. Mapping reviews are explicit actions, not a click-away
save of a source hash supplied by the browser.

## Security, execution and monthly review

The API gates every read/write on verified realm `global_admin` before database
access, validates same-origin JSON mutations and request size, and atomically
persists history and values with optimistic revisions. Server-generated signatures
and session actor identities cannot be replaced by imported browser values.
Source definitions, search/filter/sort, option matching, CSV/backup generation,
permissions, validation and undo are server responsibilities.

The browser handles input, focus, keyboard/mouse events, rendering/escaping,
selection, column sizing, requests and download transport. It keeps the authorised
workspace in memory but has no localStorage persistence or business validation.
HTML ships minimal metadata and a script-hash CSP rather than the framework
catalogues/workbooks. Auditor preview is read-only and is not an access grant.

Review this inventory at least monthly and whenever client processing changes.
Next due: 2026-10-22. Assess moving further rendering and source-detail payload
selection to the server. Record reviewer, client operations retained, risks and
migration decisions. No new scheduler is claimed by this implementation.

## Verification

Tests verify all 495 tasks are partitioned once; common rows span multiple
frameworks; unique rows have one source; framework source display numbers are
correct; source scopes and acceptance remain available; source drift requires
review; stale reviews and forged review hashes fail; source definitions are read
live; edits do not mutate source workspaces; access gates and revision conflicts
work; CSV values are neutralised; and both shipped table tabs behave correctly.

Chromium visual checks cover common/unique desktop views, mobile page overflow,
hover-only filters, runtime errors and deep links into all three framework task
dialogs. These use mocked session/database dependencies, not production access.
