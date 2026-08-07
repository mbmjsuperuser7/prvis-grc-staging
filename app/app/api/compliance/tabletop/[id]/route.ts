export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'
import { ObjectId } from 'mongodb'

// PATCH /api/compliance/tabletop/[id]
// Body: { decisions: Record<number,string>, action: 'save_step' | 'complete' }
// On complete: saves all decisions + creates remediation tasks for identified gaps
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const orgId  = claims.activeOrgId || claims.organization?.id
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'write', 'document')
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  const { decisions, action, gaps } = await req.json()

  const col = await getUserCollection(region, 'tabletop_exercises')

  let exerciseId: ObjectId
  try { exerciseId = new ObjectId(params.id) }
  catch { return NextResponse.json({ error: 'Invalid exercise ID' }, { status: 400 }) }

  const exercise = await col.findOne({ _id: exerciseId, orgId })
  if (!exercise) return NextResponse.json({ error: 'Exercise not found' }, { status: 404 })

  if (action === 'save_step') {
    // Save decisions so far without completing
    await col.updateOne(
      { _id: exerciseId },
      { $set: { decisions, status: 'in_progress', updatedAt: new Date().toISOString() } }
    )
    return NextResponse.json({ ok: true })
  }

  if (action === 'complete') {
    // Build gaps from decisions that mention issues
    const identifiedGaps = gaps || []

    // Create remediation tasks from gaps
    const taskCol = await getUserCollection(region, 'remediation_tasks')
    const tasks   = []
    for (const gap of identifiedGaps) {
      const task = {
        orgId,
        title:       gap.title || `Fix identified gap: ${gap.description?.slice(0,60)}`,
        description: gap.description || '',
        source:      'tabletop',
        sourceId:    params.id,
        control:     gap.control || null,
        severity:    gap.severity || 'medium',
        status:      'open',
        assignedTo:  null,
        dueDate:     null,
        createdAt:   new Date().toISOString(),
        updatedAt:   new Date().toISOString(),
        createdBy:   claims.sub,
      }
      const { insertedId } = await taskCol.insertOne(task)
      tasks.push({ ...task, _id: insertedId })
    }

    // Mark exercise complete
    await col.updateOne(
      { _id: exerciseId },
      { $set: {
        decisions,
        status:    'completed',
        gaps:      identifiedGaps,
        completedAt: new Date().toISOString(),
        updatedAt:   new Date().toISOString(),
        remediationTaskIds: tasks.map(t => t._id.toString()),
      }}
    )

    // Update org_controls status to in_progress for controls with identified gaps
    if (identifiedGaps.length > 0) {
      const controlCol = await getUserCollection(region, 'org_controls')
      for (const gap of identifiedGaps) {
        if (gap.control) {
          const [fwId, ctrlId] = gap.control.includes(':') ? gap.control.split(':') : ['soc2', gap.control]
          await controlCol.updateOne(
            { orgId, frameworkId: fwId, controlId: ctrlId, status: { $in: ['not_started', 'failing'] } },
            { $set: { status: 'in_progress', updatedAt: new Date().toISOString() },
              $push: { comments: {
                id: `tt-${Date.now()}`,
                text: `Gap identified in tabletop exercise: ${gap.description?.slice(0,200)}`,
                type: 'tabletop_gap',
                createdAt: new Date().toISOString(),
              } as any }}
          )
        }
      }
    }

    return NextResponse.json({ ok: true, tasksCreated: tasks.length, tasks })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
