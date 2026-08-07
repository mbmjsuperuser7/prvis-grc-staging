export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'

// GET — org GRC context
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  // SECURITY FIX: was `searchParams.get('orgId') || claims.activeOrgId` -- let any
  // authenticated user read another org's GRC context.
  const orgId = claims.activeOrgId
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'read', 'document')
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const col   = await getUserCollection(await getOrgRegion(orgId), 'org_context')
  const ctx   = await col.findOne({ orgId }) || { orgId, complete: false }
  return NextResponse.json({ context: ctx })
}

// PUT — save/update org GRC context (full replace)
export async function PUT(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const body  = await req.json()
  // SECURITY FIX: was `body.orgId || claims.activeOrgId` -- let any authenticated user
  // overwrite another org's GRC context (industry, tech stack, compliance targets, etc.)
  const orgId = claims.activeOrgId
  const col   = await getUserCollection(await getOrgRegion(orgId), 'org_context')

  const ALLOWED_FIELDS = [
    'industry', 'size', 'founded', 'hq', 'geography', 'remoteWork',
    'ownOffices', 'ownDevelopment', 'technology', 'cloudProviders',
    'scm', 'cicd', 'idp', 'mfaEnabled', 'byod', 'devices',
    'dataTypes', 'processesPII', 'processesPayment', 'processesHealth',
    'customerTypes', 'criticalVendors', 'regulations', 'certifications',
    'targetCertifications', 'auditTimeline', 'rto', 'rpo',
    'criticalServices', 'teamHasCSIO', 'teamHasLegal', 'onCall',
  ]

  const update: Record<string, any> = { orgId, updatedAt: new Date().toISOString(), complete: false }
  for (const field of ALLOWED_FIELDS) {
    if (field in body) update[field] = body[field]
  }

  // Determine completeness
  const required = ['industry','size','geography','technology','dataTypes','customerTypes']
  update.complete = required.every(f => update[f] || body[f])

  await col.updateOne({ orgId }, { $set: update }, { upsert: true })
  return NextResponse.json({ ok: true, complete: update.complete })
}
