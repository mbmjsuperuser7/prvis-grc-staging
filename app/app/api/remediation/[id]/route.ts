export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getOrgCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.orgId
  const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const updates = await req.json()
  const allowed = ['status','priority','assigneeId','assigneeEmail','dueDate',
                   'linkedTicket','description','evidenceIds','notes']
  const $set: any = { updatedAt: new Date().toISOString() }
  for (const k of allowed) if (updates[k] !== undefined) $set[k] = updates[k]
  if (updates.status === 'resolved') $set.resolvedAt = new Date().toISOString()

  const col = await getOrgCollection(region, 'remediation_tasks', orgId)
  await col.updateOne({ taskId: params.id }, { $set })

  // Recount open tasks on the control
  const task = await col.findOne({ taskId: params.id })
  if (task?.pcfControlId) {
    const openCount = await col.countDocuments({
      pcfControlId: task.pcfControlId,
      status: { $in: ['open','in_progress'] }
    })
    const ctrlCol = await getOrgCollection(region, 'controls', orgId)
    await ctrlCol.updateOne({ pcfControlId: task.pcfControlId }, { $set: { openTasks: openCount } })
  }

  return NextResponse.json({ ok: true })
}
