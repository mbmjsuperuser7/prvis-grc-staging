import { NextRequest, NextResponse } from 'next/server'
import { can } from '@prvis/pbac'
import { hasFeature } from '@prvis/entitlements'
import { getSessionFromReq } from '@/lib/session'
import { TEMPLATES } from '@/lib/templates'

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId } = session as any
  if (orgId) {
    const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
    if (!entitled) return NextResponse.json({ error: 'Org not entitled to grc' }, { status: 403 })
  }
  const allowed = await can(userId, orgId || '', 'grc', 'read', 'template')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  return NextResponse.json({ templates: TEMPLATES })
}
