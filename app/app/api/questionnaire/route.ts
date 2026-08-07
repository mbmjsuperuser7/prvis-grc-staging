/**
 * /api/questionnaire
 * POST — create new questionnaire assessment (PBAC: write on questionnaire)
 * GET  — list questionnaires visible to this user (PBAC: filtered by accessible resourceIds)
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { can, listAccessibleResources } from '@prvis/pbac'
import { hasFeature } from '@prvis/entitlements'
import { getUserCollection } from '@prvis/db'
import { generateULID } from '@/lib/ulid'
import { calculateRiskScore } from '@/lib/risk/calculator'

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId, activeOrgId, region } = session as any
  const effectiveOrgId = activeOrgId || orgId

  // ENTITLEMENT GATE — was missing entirely. Only applies to org accounts;
  // personal accounts deliberately bypass PBAC too (below), via their own
  // quarterly-limit system instead, and that existing behaviour is preserved.
  if (orgId) {
    const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
    if (!entitled) return NextResponse.json({ error: 'Org not entitled to grc' }, { status: 403 })
  }

  const allowed = await can(userId, orgId || 'personal', 'grc', 'write', 'questionnaire')
  // For personal accounts, bypass PBAC (no org) but enforce personal limits
  if (!allowed && session.orgId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // Personal account quarterly limit enforcement
  if (session.accountType === 'personal' || !session.orgId) {
    const users    = await import('@prvis/db').then(m => m.getIdentityCollection('users'))
    const dbUser   = await (await users).findOne({ kcUserId: userId })
    const quarter  = new Date()
    const quarterKey = `${quarter.getFullYear()}-Q${Math.ceil((quarter.getMonth()+1)/3)}`

    const usage = dbUser?.personalUsage
    if (usage?.quarterKey === quarterKey && (usage?.assessmentsCreated || 0) >= 2) {
      return NextResponse.json({
        error: 'Quarterly limit reached. Prvis Personal includes 2 vendor assessments per quarter. Upgrade to Prvis Enterprise for more.',
        code:  'PERSONAL_LIMIT_REACHED',
      }, { status: 429 })
    }

    // Increment counter
    await (await users).updateOne(
      { kcUserId: userId },
      { $set: {
        'personalUsage.quarterKey':         quarterKey,
        'personalUsage.assessmentsCreated': (usage?.quarterKey === quarterKey ? (usage.assessmentsCreated || 0) : 0) + 1,
      }}
    )

    // Personal accounts: only 1 recipient allowed — enforce in vendorEmail field
    const { vendorEmail } = await req.clone().json().catch(() => ({}))
    if (Array.isArray(vendorEmail) && vendorEmail.length > 1) {
      return NextResponse.json({
        error: 'Prvis Personal supports 1 recipient per assessment. Upgrade to Prvis Enterprise for multiple recipients.',
        code:  'PERSONAL_LIMIT_RECIPIENTS',
      }, { status: 400 })
    }
  }


  const { vendorName, vendorType, riskLevel, responses, engagementId } = await req.json()

  // Calculate risk score using org's methodology (or default)
  const riskScore = await calculateRiskScore({ orgId, region, responses, riskLevel })

  const id = generateULID()
  const col = await getUserCollection(region, 'questionnaires')

  await col.insertOne({
    _id:           id,
    orgId,
    createdBy:     userId,
    engagementId:  engagementId || null,
    vendorName,
    vendorType,
    riskLevel,
    responses,
    riskScore,
    status:        'draft',
    sharedWithVendors: [],
    auditTrail:    [{
      event:     'created',
      actor:     userId,
      timestamp: new Date(),
      detail:    `Created vendor assessment for ${vendorName}`,
    }],
    createdAt:  new Date(),
    updatedAt:  new Date(),
  })

  return NextResponse.json({ questionnaireId: id, riskScore }, { status: 201 })
}

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId, activeOrgId, region } = session as any
  const effectiveOrgId = activeOrgId || orgId

  if (orgId) {
    const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
    if (!entitled) return NextResponse.json({ error: 'Org not entitled to grc' }, { status: 403 })
  }

  // Find which questionnaires this user can see
  const accessible = await listAccessibleResources(userId, orgId, 'grc', 'read', 'questionnaire')

  const col = await getUserCollection(region, 'questionnaires')

  let query: any = { orgId }
  if (accessible !== 'all') {
    // User can only see specific questionnaires
    if (accessible.length === 0) return NextResponse.json({ questionnaires: [] })
    query._id = { $in: accessible }
  }

  const questionnaires = await col
    .find(query)
    .sort({ createdAt: -1 })
    .project({ responses: 0 }) // don't send full responses in list view
    .toArray()

  return NextResponse.json({ questionnaires })
}
