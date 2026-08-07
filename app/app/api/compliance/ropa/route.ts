export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getOrgCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'
import { randomUUID } from 'crypto'

export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId = claims.orgId; const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  // ROPA is a GDPR-specific requirement -- gate on 'gdpr' specifically, not a
  // generic 'access' check, so an org entitled to iso27001 but not gdpr can't
  // reach this via a different route.
  const gate = await requireAccess(claims, 'grc', 'read', 'document', 'gdpr')
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const col    = await getOrgCollection(region, 'ropa', orgId)
  const entries = await col.find({}).sort({ createdAt: -1 }).toArray()
  return NextResponse.json({ entries })
}

export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId = claims.orgId; const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })
  const body = await req.json()
  const now  = new Date().toISOString()
  const entry = { ropaId: randomUUID(), ...body, status: 'active', createdAt: now, updatedAt: now }
  const col  = await getOrgCollection(region, 'ropa', orgId)
  await col.insertOne(entry)
  return NextResponse.json({ ok: true, entry }, { status: 201 })
}
