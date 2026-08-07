/**
 * POST /api/policies/delegate
 * CISO (or org_owner) delegates one of their policies to another user.
 * Delegation is always time-limited. Max depth = 1 (delegate cannot re-delegate).
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { delegatePolicy, can } from '@prvis/pbac'
import { hasFeature } from '@prvis/entitlements'

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId } = session as any
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
  if (!entitled) return NextResponse.json({ error: 'Org not entitled to grc' }, { status: 403 })

  const {
    sourcePolicyId,   // the policy being delegated
    delegateUserId,   // who receives the delegation
    validUntil,       // required — delegation must expire
    notes,
  } = await req.json()

  if (!sourcePolicyId || !delegateUserId || !validUntil) {
    return NextResponse.json({ error: 'sourcePolicyId, delegateUserId and validUntil are required' }, { status: 400 })
  }

  // Caller must have admin rights in their org to delegate
  const allowed = await can(userId, orgId, 'grc', 'admin', 'policy')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const newPolicyId = await delegatePolicy({
      sourcePolicyId,
      delegateUserId,
      grantedBy: userId,
      validUntil,
      notes,
    })

    if (!newPolicyId) {
      return NextResponse.json({ error: 'Source policy not found' }, { status: 404 })
    }

    return NextResponse.json({ policyId: newPolicyId }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
