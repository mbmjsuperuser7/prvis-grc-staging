export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getOrgCollection, getSystemCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'

export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId = claims.orgId; const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'read', 'document', 'iso27001')
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  // Get ISO 27001 Annex A requirements
  const reqCol  = await getSystemCollection('framework_requirements')
  let requirements = await reqCol.find({ frameworkId: 'iso27001' }).sort({ requirementId: 1 }).toArray()

  if (requirements.length === 0) {
    const { getAllFrameworkRequirements } = await import('@/lib/pcf/requirements-fallback')
    requirements = getAllFrameworkRequirements('iso27001')
  }

  // Get org's SoA entries
  const soaCol = await getOrgCollection(region, 'soa', orgId)
  const entries = await soaCol.find({ frameworkId: 'iso27001' }).toArray()
  const entryMap = new Map(entries.map((e: any) => [e.requirementId, e]))

  const soa = requirements.map((req: any) => ({
    ...req,
    included:             entryMap.get(req.requirementId)?.included ?? true,
    justification:        entryMap.get(req.requirementId)?.justification || '',
    implementationStatus: entryMap.get(req.requirementId)?.implementationStatus || 'not_started',
    ownerId:              entryMap.get(req.requirementId)?.ownerId || null,
    notes:                entryMap.get(req.requirementId)?.notes || '',
  }))

  return NextResponse.json({ soa })
}

export async function PATCH(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId = claims.orgId; const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const { requirementId, included, justification, implementationStatus, notes } = await req.json()
  const col = await getOrgCollection(region, 'soa', orgId)
  await col.updateOne(
    { requirementId, frameworkId: 'iso27001' },
    { $set: { requirementId, frameworkId: 'iso27001', included, justification,
               implementationStatus, notes, updatedAt: new Date().toISOString() } },
    { upsert: true }
  )
  return NextResponse.json({ ok: true })
}
