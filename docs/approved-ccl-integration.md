# Approved ISO27001 and GDPR catalogue pages

Imported from `mbmjsuperuser7/prvis-grc-chatgpt` commit
`638e922ed416cb13ffd5e04f11e0d97d5afbe419` on 2026-09-21.

## Entry points

| Route | Content |
| --- | --- |
| `/admin/ccl/iso-27001` | Approved ISO27001 v9 page: 157 tasks, Annex A, SoA, Controls and Requirements |
| `/admin/ccl/gdpr` | Approved GDPR v2 page: 156 locally numbered tasks, Articles, Applicability, Controls and Requirements |
| Either route with `?download=workbook` | Exact workbook embedded in the approved page |

The Control Library sidebar and Framework versions table link to both task
catalogues and downloads. Existing source inventories remain reachable. The
source catalogue also links to both approved task catalogues. Framework pages
link back to Control Library, source catalogue, product plan and each other.
All these links perform ordinary document navigation.

The framework entry points are Node.js App Router GET handlers returning the
reviewed complete HTML documents. They replace the older `page.tsx` entry
points at the same URLs. This preserves the approved layout and JavaScript
without mixing in unrelated global CSS or adding an iframe. Old `_Client.tsx`
implementations remain in the repository but no longer serve these routes.

## Access and data boundaries

Both HTML and workbook responses call the existing `getSessionClaims` and
`requireStaffAccess(..., ['global_admin'])` before loading catalogue payloads.
Responses are private and not cacheable. They are not public files under
`app/public`. The current `/admin/:path*` middleware matcher is retained.

Browser preview state is keyed by framework and a hash of the verified staff
issuer/subject. It is not shared between staff identities. The approved backup
import/export functions remain available for moving previous preview records.
No old unscoped browser state is silently imported. Authenticated session
handling and roles have not been relaxed.

The workbook catalogue definitions are the approved release snapshot. Preview
assignments, evidence references and applicability decisions remain browser-local;
they do not write customer projects or the existing `ccl_controls` collection.
The existing shared control-authoring API and customer compliance APIs remain
unchanged. Connecting framework definition editing to that release workflow is
separate work. Further common-task consolidation is explicitly deferred.

## Source and reproduction

`app/lib/ccl/approved/manifest.json` records source and workbook checksums.
`ccl/ISO27001_Task_Catalogue_v3.xlsx` and `ccl/GDPR_Task_Catalogue_v2.xlsx`
are byte-identical to the workbooks downloaded by the pages. Existing workbook
files are retained.

To import a newer reviewed source snapshot, update the pinned source revision
in `scripts/import-approved-ccl.py`, then run:

```sh
python scripts/import-approved-ccl.py /path/to/prvis-grc-chatgpt
node scripts/test-approved-ccl.cjs
```

The importer changes only application links and preview labels. It preserves
the catalogue data, task decomposition, mapping roles, workbook bytes and page
interaction code. Generated payloads are server-only imports bundled by Next.js;
the existing standalone Docker build requires no extra runtime file copies.

## Validation and deployment

Run `node scripts/test-approved-ccl.cjs` after installing the app dependencies.
It exercises the actual route/response modules and real staff-role evaluator,
with mocked verified-session claims, checks access denial before payload load,
verifies workbook bytes and numbering, checks document syntax and navigation,
and verifies staff storage isolation. Its report is in `docs/validation`.

Both actual framework handlers also passed an isolated production build using the repository Next.js 14.2.3 version, session/PBAC dependencies and middleware. The inherited configuration skips type/lint validation; the existing session module emitted its Edge crypto warning. This is not a full-application build claim.

The existing build-and-push workflow builds the full application and publishes
the versioned Docker image after pushing main. A repository push does not itself
prove that the running GRC server has pulled that image. After deployment, sign
in as a PRVIS global administrator, open Control Library, follow each framework,
switch tabs, open task details and download its workbook. Verify that customer
accounts cannot retrieve either page or workbook. Browser visual acceptance
remains a deployment check.
