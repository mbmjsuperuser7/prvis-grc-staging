# Candidate common tasks — matching and approval

Decision date: 2026-09-22. Route: `/admin/ccl/common#tab:candidates`.
This document supersedes the initial static 50-common/382-unique classification.

## Matching identity

Commonality is action + target + expected result, informed by task type.
Scope, applicable populations, framework evidence and operating frequency remain
implementation parameters. They are not equality conditions. Different operational
stages, such as deploy EDR versus investigate malware alerts, remain distinct.

`matcher.cjs` runs on the server. The first version has explicit, inspectable rules
for common security operations and normalises equivalent vocabulary such as
install/deploy, multifactor/MFA and laptop/workstation/endpoint. Matching rules
extract a proposed action, target, outcome and task type; the explanation and
matcher version are retained. Type differences are surfaced for review.

Sources are bucketed by structured identity, rather than every possible task pair.
An exact normalised-statement fallback proposes matches without claiming that
unknown action/target/result fields have been resolved. Broad and compound
statements are flagged for decomposition review; safeguards are not invented from
an umbrella security statement. Unrecognised unmatched tasks stay unassessed.

This is an initial deterministic rule/vocabulary engine, not an embedding model,
LLM semantic classifier or proof of exhaustive commonality. The vocabulary needs
extension and calibration against reviewed examples as more frameworks are added.
There are no external AI calls, browser matching or new runtime ML dependencies.
Rules identify candidates; only an explicit admin approval creates a common task.

Matching runs once during workflow initialisation and on **Identify candidates**.
It does not rerun on each page load and is not yet a scheduled background worker.
Live source signatures flag stale proposals. Repeat scans do not duplicate an
existing source set or resurrect a rejected proposal; use Reopen discussion.

## Candidate fields and interaction

The third tab uses the established framework table, filters, search, adjustable
columns and source-number columns. Click Description or Details to open a
candidate. Add candidate creates a manually authored proposal. Its fields are:

- Description and task type (Technical, Administrative, Process, etc.).
- Action, target and expected result.
- Completion criteria and evidence requirements.
- Applicability/scope parameters and frequency/trigger.
- Commonality rationale and decomposition/source coverage notes.
- Source tasks, displaying each framework's actual task number.

A manual draft may be saved before source mappings are complete. Source selection
and the structured definition save together through an explicit Save/Cancel form.
Approval requires a classified type, complete identity, completion criteria,
commonality rationale and active sources from at least two frameworks. Broad or
compound source coverage requires an explicit decomposition note. The approver
must assess whether the note and proposed task actually preserve the source work.
The server cannot prove the truth of an administrator's semantic judgement.

## Discussion, decision and promotion

Any verified global admin can discuss, edit, approve or reject a candidate.
PRVIS/tenant-admin roles alone are insufficient. A distinct second approver is
not enforced; actor identities are recorded so a future separation-of-duties
policy can be added explicitly if required.

Discussion is internal and attributed to the verified session. Approval and
rejection require a reason. Rejected proposals can be reopened; approved proposals
are immutable decision records. Approved and rejected proposals leave the pending
queue and remain accessible through **Reviewed candidates**.

Approval atomically creates the canonical common task, preserves the candidate
and its discussion, records the approving identity/time/reason, and archives the
previous unique source rows. Action, target, expected result and all proposal
parameters move with the task. Execution starts Not started; completion evidence,
owners and statuses are never copied from source frameworks or previous rows.

The source task partition remains exhaustive: each source belongs to exactly one
non-superseded canonical row. Approval fails if a source is deleted or already
assigned to an approved common row. Overlapping proposals therefore require an
explicit mapping revision rather than silently stealing another group's source.
Source edits after proposal review block approval until the proposal is reviewed
and saved against the current source signatures. Common revision checks protect
against simultaneous approvals/edits. Subsequent upstream changes retain the
normal Common controls mapping-review warning.

## Migration of the earlier provisional mappings

The previous 50 static groups are proposals, not admin approvals. Initialisation
moves them to the candidate queue and preserves their old rows, notes, execution
values and history under **Archived mappings**. Their source tasks return to
individual unapproved rows; prior group completion is not copied to them.
Previously deleted mappings remain rejected rather than silently reappearing as
pending. The migration is versioned and idempotent, persisted with a revision
check. The migration event is explicitly attributed to the system, not an admin.

On the current baseline, all 495 source tasks remain represented and the first
queue has 52 proposals, including retained earlier proposals and newly discovered
source sets. These are run results, not a fixed target or an assertion of complete
matching. Counts change as admins decide proposals and extend the matching rules.
“Unique controls” currently means no approved common mapping; it is not proof of
semantic uniqueness. The existing Framework filter selects memberships; a separate
multi-framework comparison/reclassification selector remains outside this change.

## Security and client execution

All matching, parsing, candidate validation, signatures, approval transitions,
source partition checks and persistence run on the server. The browser captures
form values and source selection, renders authorised records, handles focus/events
and sends requests. It does not classify tasks or decide permissions.

The existing same-origin JSON protection, request size limit, verified global-admin
gate, private/no-store responses and script-hash CSP remain in force. Candidate
records and discussions are excluded from auditor preview. Internal decision
history cannot be restored by an arbitrary history edit to bypass approval.
Imports do not forge candidate approvals or replace candidate history; backups
export the complete workspace for preservation. The existing in-place Import
backup operation restores ordinary values for the same record set, not topology
or candidate workflow state from another environment.

Review this browser execution inventory at least monthly (next due 2026-10-22),
including payload minimisation for large source selectors and archived records.
No new scheduled automation is claimed.

## Verification

Model/API checks cover identity separation, compound detection, idempotent scans,
legacy preservation, candidate drafts, discussion attribution, rejection/reopening,
stale source rejection, atomic promotion, exhaustive source coverage, blocked
archive restoration, authorisation and preview isolation. Shipped editor tests
exercise the third tab, form editing, discussion, approval, manual addition,
filters, reset and permission loss. Chromium checks desktop/mobile rendering,
hover-only filters, dialog layout, page overflow and runtime errors.

Session/database dependencies are mocked for these checks. Production deployment
and a live authenticated test remain separate gates.
