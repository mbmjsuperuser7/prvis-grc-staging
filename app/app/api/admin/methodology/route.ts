/**
 * /api/admin/methodology
 * GET  — get org's current risk methodology
 * POST — save custom methodology (org_admin only, PBAC-gated)
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { can } from '@prvis/pbac'
import { getUserCollection } from '@prvis/db'
import { getOrgById } from '@/lib/org-region'
import { getRegionalIdentityCollection } from '@prvis/db'
import { evaluate } from 'mathjs'

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId, activeOrgId, region } = session as any
  const effectiveOrgId = activeOrgId || orgId
  const allowed = await can(userId, orgId, 'grc', 'read', 'methodology')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const col = await getUserCollection(region, 'risk_methodologies')
  const methodology = await col.findOne({ orgId, active: true })

  return NextResponse.json({
    methodology: methodology || null,
    usingDefault: !methodology,
  })
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId, activeOrgId, region } = session as any
  const effectiveOrgId = activeOrgId || orgId

  // Only org_admin can change risk methodology
  const allowed = await can(userId, orgId, 'grc', 'admin', 'methodology')
  if (!allowed) return NextResponse.json({ error: 'Forbidden — org admin required' }, { status: 403 })

  const body = await req.json()
  const { formula, thresholds, likelihoodScale, impactScale, assetCriticality, label } = body

  // ── Validate formula is safe (mathjs only — no eval) ──────────────────────
  if (formula) {
    try {
      evaluate(formula, { likelihood: 3, impact: 3, control_coverage_pct: 0.7, asset_criticality: 3 })
    } catch (e: any) {
      return NextResponse.json({ error: `Invalid formula: ${e.message}` }, { status: 400 })
    }
  }

  const col = await getUserCollection(region, 'risk_methodologies')

  // Deactivate any existing active methodology (version history preserved)
  await col.updateMany({ orgId, active: true }, { $set: { active: false } })

  // Save new version
  const result = await col.insertOne({
    orgId,
    label:           label || 'Custom methodology',
    formula:         formula || 'likelihood * impact',
    thresholds:      thresholds || [
      { max: 4,  rating: 'Low'      },
      { max: 9,  rating: 'Medium'   },
      { max: 17, rating: 'High'     },
      { max: 25, rating: 'Critical' },
    ],
    likelihoodScale: likelihoodScale || { min: 1, max: 5 },
    impactScale:     impactScale     || { min: 1, max: 5 },
    assetCriticality: assetCriticality || 3,
    active:          true,
    createdBy:       userId,
    createdAt:       new Date(),
  })

  // Update org settings to 'custom' -- FIXED: was a single, always-Americas
  // collection; find the org first (searches all shards) to know which region's
  // collection to actually update.
  const orgForUpdate = await getOrgById(orgId)
  if (orgForUpdate) {
    const orgs = await getRegionalIdentityCollection(orgForUpdate.region || 'americas', 'orgs')
    await orgs.updateOne({ _id: orgId as any }, { $set: { 'settings.riskMethodology': 'custom' } })
  }

  return NextResponse.json({ methodologyId: result.insertedId.toString() }, { status: 201 })
}
