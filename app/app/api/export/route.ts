import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { hasFeature } from '@prvis/entitlements'
import { can } from '@prvis/pbac'
import { getSignatureAudit, generateAuditPage } from '@/lib/signing'

export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const orgId  = claims.organization?.id || claims.activeOrgId || claims.orgId
  const id     = req.nextUrl.searchParams.get('id')
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  // NOTE: requireAccess()'s single resourceId param assumes it's valid for
  // BOTH gates -- that only holds when resourceId is a framework name
  // ('iso27001'), not a document ID like this one. hasFeature() has no
  // concept of a specific document; called separately here for that reason.
  const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
  if (!entitled) return NextResponse.json({ error: 'Org not entitled to grc' }, { status: 403 })
  const authorized = await can(claims.sub, orgId, 'grc', 'read', 'document', id)
  if (!authorized) return NextResponse.json({ error: 'Not authorized for this document' }, { status: 403 })

  const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region

  const col = await getUserCollection(region, 'documents')
  const doc = await col.findOne({ _id: id, orgId })
  if (!doc) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const signatures = await getSignatureAudit(id, region)
  const auditText  = signatures.length > 0 ? generateAuditPage(signatures) : ''

  const html = `<!DOCTYPE html>
<html lang="${doc.language || 'en'}">
<head>
<meta charset="UTF-8">
<title>${doc.templateTitle}</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; max-width: 800px; margin: 40px auto; color: #1a1a2e; line-height: 1.7; padding: 0 20px; }
  h1 { font-size: 24px; border-bottom: 2px solid #00c896; padding-bottom: 12px; margin-bottom: 8px; }
  .meta { color: #666; font-size: 13px; margin-bottom: 32px; }
  h2 { font-weight: 700; margin-top: 32px; margin-bottom: 12px; color: #0d1b2e; text-transform: uppercase; letter-spacing: 0.05em; font-size: 12px; }
  pre { white-space: pre-wrap; font-family: inherit; font-size: 14px; background: #f8f9fa; border-left: 3px solid #00c896; padding: 16px; border-radius: 4px; }
  .audit { margin-top: 40px; border-top: 2px solid #eee; padding-top: 20px; }
  .audit pre { font-family: monospace; font-size: 12px; background: #f0f0f0; }
  @media print { body { margin: 20px; } }
</style>
</head>
<body>
  <h1>${doc.templateTitle}</h1>
  <div class="meta">Organisation: ${doc.orgId} · Created: ${new Date(doc.createdAt).toLocaleDateString('en-GB')} · Language: ${doc.language || 'en'}</div>
  ${doc.sections?.map((s: any) => `<h2>${s.title}</h2><pre>${s.content}</pre>`).join('\n')}
  ${auditText ? `<div class="audit"><h2>Signing Audit Trail</h2><pre>${auditText}</pre></div>` : ''}
</body>
</html>`

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="${doc.templateSlug}-${id}.html"`,
    }
  })
}
