export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims }  from '@/lib/session'
import { getOrgCollection }  from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'
import { randomUUID } from 'crypto'

// GET /api/remediation?controlId=pcf:ac:mfa-privileged&status=open
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId     = claims.orgId
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'read', 'document')
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const region    = await getOrgRegion(orgId)  // FIXED: was claims.region
  const controlId = req.nextUrl.searchParams.get('controlId')
  const status    = req.nextUrl.searchParams.get('status')

  const col    = await getOrgCollection(region, 'remediation_tasks', orgId)
  const filter: any = {}
  if (controlId) filter.pcfControlId = controlId
  if (status)    filter.status = status
  const tasks = await col.find(filter).sort({ priority: 1, createdAt: -1 }).toArray()
  return NextResponse.json({ tasks })
}

// POST /api/remediation — create remediation task from failing control
export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.orgId
  const region = await getOrgRegion(orgId)  // FIXED: was claims.region
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const { pcfControlId, frameworkId, title, description, priority, assigneeId,
          assigneeEmail, dueDate, linkedTicket, source } = await req.json()

  if (!pcfControlId || !title) return NextResponse.json({ error: 'pcfControlId and title required' }, { status: 400 })

  const col  = await getOrgCollection(region, 'remediation_tasks', orgId)
  const now  = new Date().toISOString()
  const task = {
    taskId: randomUUID(), pcfControlId, frameworkId: frameworkId || null,
    title, description: description || '',
    priority: priority || 'medium',
    status: 'open',
    assigneeId: assigneeId || null, assigneeEmail: assigneeEmail || null,
    dueDate: dueDate || null, linkedTicket: linkedTicket || null,
    evidenceIds: [], source: source || 'manual',
    createdBy: claims.sub, createdAt: now, updatedAt: now,
  }
  await col.insertOne(task)

  // Update openTasks count on control
  const ctrlCol = await getOrgCollection(region, 'controls', orgId)
  const openCount = await (await getOrgCollection(region, 'remediation_tasks', orgId))
    .countDocuments({ pcfControlId, status: { $in: ['open','in_progress'] } })
  await ctrlCol.updateOne({ pcfControlId }, { $set: { openTasks: openCount } })

  return NextResponse.json({ ok: true, task }, { status: 201 })
}
