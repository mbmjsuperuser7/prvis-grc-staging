import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { can } from '@prvis/pbac'
import { hasFeature } from '@prvis/entitlements'
import { getUserCollection } from '@prvis/db'
import { signDocument, getSignatureAudit } from '@/lib/signing'

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { sub: userId, organization, activeOrgId, region, email, name } = session as any
  const orgId = organization?.id || activeOrgId
  const effectiveOrgId = orgId
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })
  const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
  if (!entitled) return NextResponse.json({ error: 'Org not entitled to grc' }, { status: 403 })
  const { documentId } = await req.json()
  const allowed = await can(userId, orgId, 'grc', 'sign', 'document', documentId)
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const col = await getUserCollection(region, 'documents')
  const doc = await col.findOne({ _id: documentId as any })
  if (!doc) return NextResponse.json({ error: 'Document not found' }, { status: 404 })
  const content = doc.sections?.map((s: any) => `${s.title}\n${s.content}`).join('\n\n') || ''
  const sig = await signDocument({
    documentId,
    documentContent: content,
    signerEmail: email || '',
    signerName: name || email || '',
    signerOrgId: orgId,
    signerUserId: userId,
    ipAddress: req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'unknown',
    userAgent: req.headers.get('user-agent') || 'unknown',
    sessionToken: req.cookies.get('prvis_session')?.value || 'unknown',
    region: session.region || 'us',
  })
  return NextResponse.json({ signatureId: sig._id?.toString() }, { status: 201 })
}

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const documentId = req.nextUrl.searchParams.get('documentId')
  if (!documentId) return NextResponse.json({ error: 'documentId required' }, { status: 400 })
  const { sub: userId2, organization: org2, activeOrgId: aOrgId2, region: region2 } = session as any
  const signatures = await getSignatureAudit(documentId, session.region || 'us')
  return NextResponse.json({ signatures })
}
