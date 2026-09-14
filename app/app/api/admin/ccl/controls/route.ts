/**
 * /api/admin/ccl/controls
 * Prvis-staff only. Real, shared persistence for the Common Control Library
 * authoring UI (control-library page, Controls tab) -- replaces its
 * previous per-browser localStorage persistence, which meant "adding a
 * control" never actually worked across browsers or users.
 *
 * Stored shape matches exactly what the UI already uses (id, name, area,
 * nature, outcome, frameworks, reuse, lifecycle, version, source, guidance,
 * tasks). This is deliberately NOT the same shape as lib/pcf/controls.ts's
 * PcfControl type (domain, statement, testProcedure, evidenceTypes, etc.)
 * -- reconciling these two into one real schema, so this authoring UI
 * actually populates pcf_controls/control_req_map instead of a parallel
 * collection, is tracked as a follow-up in prvis_grc_DEVELOPMENT.md, not
 * done here.
 */
export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getSystemCollection } from '@prvis/db'
import { requireStaffAccess } from '@prvis/pbac'

// GET /api/admin/ccl/controls -- list all
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const col = await getSystemCollection('ccl_controls')
  const controls = await col.find({}).sort({ id: 1 }).toArray()
  return NextResponse.json({ controls })
}

// POST /api/admin/ccl/controls -- create (isNew) or update (existing id) one control
export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const body = await req.json().catch(() => null)
  if (!body?.id || !body?.name) {
    return NextResponse.json({ error: 'id and name required' }, { status: 400 })
  }

  const col = await getSystemCollection('ccl_controls')
  const now = new Date().toISOString()
  await col.updateOne(
    { _id: body.id },
    { $set: { ...body, _id: body.id, updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true }
  )
  return NextResponse.json({ ok: true })
}

// DELETE /api/admin/ccl/controls?id=CC-XXX-001 -- remove a draft control
// (Released controls are retired via POST with lifecycle:'Retired' instead
// of deleted -- matches the UI's own existing rule.)
export async function DELETE(req: NextRequest) {
  const claims = await getSessionClaims(req)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const col = await getSystemCollection('ccl_controls')
  await col.deleteOne({ _id: id })
  return NextResponse.json({ ok: true })
}
