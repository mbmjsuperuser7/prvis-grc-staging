export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { can } from '@prvis/pbac'
import { grantEntitlement, revokeEntitlement, listEntitlements } from '@prvis/entitlements'

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { userId, orgId, staffRole } = session as any

  const targetOrgId = req.nextUrl.searchParams.get('orgId') || orgId

  // Prvis staff or org admin
  const isStaff = !!staffRole
  const isAdmin = await can(userId, targetOrgId, 'grc', 'admin', 'entitlement')
  if (!isStaff && !isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const entitlements = await listEntitlements(targetOrgId)
  return NextResponse.json({ entitlements })
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { userId, staffRole } = session as any
  if (!staffRole) return NextResponse.json({ error: 'Prvis staff only' }, { status: 403 })

  const body = await req.json()
  const id = await grantEntitlement({
    ...body,
    addedBy:   userId,
    used:      0,
    active:    true,
    createdAt: new Date().toISOString(),
  })
  return NextResponse.json({ entitlementId: id }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const { staffRole } = session as any
  if (!staffRole) return NextResponse.json({ error: 'Prvis staff only' }, { status: 403 })

  const { entitlementId } = await req.json()
  await revokeEntitlement(entitlementId)
  return NextResponse.json({ ok: true })
}
