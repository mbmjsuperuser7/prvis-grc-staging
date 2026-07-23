import { NextRequest, NextResponse } from 'next/server'
import { can } from '@prvis/pbac'
import { getSessionFromReq } from '@/lib/session'
import { TEMPLATES } from '@/lib/templates'

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId } = session as any
  const allowed = await can(userId, orgId || '', 'grc', 'read', 'template')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  return NextResponse.json({ templates: TEMPLATES })
}
