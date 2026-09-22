# Restricted GRC design reference

Route: `/global-admin/design-standard` on `grc.prvis.com`.

The Node route verifies the session with `claimsFromCookie`, then uses
`requireStaffAccess(claims, ['global_admin'])` and requires a nonempty subject.
PRVIS admin, tenant admin, org admin, consultant and other roles do not grant access.
This is a GRC Global admin reference, not a PRVIS Admin or tenant settings page.

All three documents are loaded only after authorization. There is no public asset,
client bundle, API or unprotected download for this page. Responses are private and
non-cacheable; CSP disables scripts and framing. Rendering is static HTML with native
links and a contents disclosure. Theme follows the operating system. Browser Find
and Print work without application JavaScript.

Source: `docs/prvis-page-design-standard.md`, `docs/soc2-editor.md` and
`docs/soc2-client-execution-inventory.md`. Regenerate the committed server-only JSON
when any document changes:

```sh
npm install --prefix /tmp/prvis-design-build --no-save marked@14.1.0
MARKED_MODULE=/tmp/prvis-design-build/node_modules/marked/lib/marked.esm.js node scripts/build-design-standard.mjs
TYPESCRIPT_MODULE="$PWD/app/node_modules/typescript" node --test scripts/test-design-standard.cjs
```

The Markdown inputs are trusted repository documentation, not user submissions.
No Markdown library ships to the browser or becomes a production dependency.
The route test uses real staff-role policy with a mocked verified-session result;
live sign-in and deployment verification remain separate checks.
