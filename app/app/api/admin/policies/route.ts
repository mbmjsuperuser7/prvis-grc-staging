/**
 * /api/admin/policies
 * GET  — list policies for a user in an org
 * POST — grant a new policy
 * DELETE — revoke a policy
 *
 * All actions require: caller must have admin rights in the org (PBAC checked)
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { can, grantPolicy, revokePolicy } from '@prvis/pbac'
import { getIdentityCollection } from '@prvis/db'

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId } = session as any
  const targetUserId = req.nextUrl.searchParams.get('userId')
  const targetOrgId  = req.nextUrl.searchParams.get('orgId') || orgId

  // Must be admin in the org to list policies
  const allowed = await can(userId, targetOrgId, 'grc', 'admin', 'policy')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const col = await getIdentityCollection('policies')
  const query: any = { orgId: targetOrgId }
  if (targetUserId) query.identityId = targetUserId

  const policies = await col.find(query).toArray()
  return NextResponse.json({ policies })
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId } = session as any
  const body = await req.json()

  // Must be admin in the org to grant policies
  const targetOrgId = body.orgId || orgId
  const allowed = await can(userId, targetOrgId, 'grc', 'admin', 'policy')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const policyId = await grantPolicy({
    ...body,
    grantedBy: userId,
    grantedAt: new Date().toISOString(),
  })

  return NextResponse.json({ policyId }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId } = session as any
  const { policyId, targetOrgId } = await req.json()

  const allowed = await can(userId, targetOrgId || orgId, 'grc', 'admin', 'policy')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await revokePolicy(policyId)
  return NextResponse.json({ ok: true })
}
