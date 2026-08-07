import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { can } from '@prvis/pbac'
import { hasFeature } from '@prvis/entitlements'
import { getUserCollection } from '@prvis/db'
import { generateULID } from '@/lib/ulid'

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { userId, orgId, activeOrgId, region } = session as any
  const effectiveOrgId = activeOrgId || orgId
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })
  const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
  if (!entitled) return NextResponse.json({ error: 'Org not entitled to grc' }, { status: 403 })
  const allowed = await can(userId, orgId, 'grc', 'read', 'document')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const col = await getUserCollection(region, 'documents')
  const documents = await col.find({ orgId }).sort({ createdAt: -1 }).toArray()
  return NextResponse.json({ documents })
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { userId, orgId, activeOrgId, region } = session as any
  const effectiveOrgId = activeOrgId || orgId
  const allowed = await can(userId, orgId, 'grc', 'write', 'document')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json()
  const id = generateULID()
  const col = await getUserCollection(region, 'documents')
  await col.insertOne({
    _id: id, orgId, createdBy: userId,
    templateId: body.templateId,
    templateSlug: body.templateSlug,
    templateTitle: body.templateTitle,
    sections: body.sections,
    language: body.language || 'en',
    signatures: [],
    sharedWith: [],
    createdAt: new Date(), updatedAt: new Date(),
  })
  return NextResponse.json({ documentId: id }, { status: 201 })
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { userId, orgId, activeOrgId, region } = session as any
  const effectiveOrgId = activeOrgId || orgId
  const { documentId, shareWith } = await req.json()
  const allowed = await can(userId, orgId, 'grc', 'write', 'document', documentId)
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const col = await getUserCollection(region, 'documents')
  await col.updateOne({ _id: documentId as any }, { $addToSet: { sharedWith: shareWith } as any })
  return NextResponse.json({ ok: true })
}
