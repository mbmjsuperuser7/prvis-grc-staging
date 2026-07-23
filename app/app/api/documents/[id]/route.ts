import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { can } from '@prvis/pbac'
import { getUserCollection } from '@prvis/db'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { sub: userId, organization, activeOrgId, region } = session as any
  const orgId = organization?.id || activeOrgId
  const effectiveOrgId = orgId
  const allowed = await can(userId, orgId, 'grc', 'read', 'document', params.id)
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const col = await getUserCollection(region, 'documents')
  const document = await col.findOne({ _id: params.id, orgId })
  if (!document) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ document })
}
