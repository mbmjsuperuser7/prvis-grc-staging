export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'

// GET — remediation tasks for org, optionally filtered by framework/status
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { searchParams } = req.nextUrl
  // SECURITY FIX: was `searchParams.get('orgId') || claims.activeOrgId` -- this let an
  // authenticated user override their own org context via a query param and read another
  // org's remediation tasks. The session-derived value was already there as a fallback;
  // removed the client-supplied override entirely rather than just changing precedence.
  const orgId       = claims.activeOrgId
  const frameworkId = searchParams.get('frameworkId')
  const status      = searchParams.get('status')

  const col   = await getUserCollection(await getOrgRegion(orgId), 'remediation_tasks')
  const query: any = { orgId }
  if (frameworkId) query.frameworkId = frameworkId
  if (status)      query.status      = status

  const tasks = await col.find(query)
    .sort({ priority: 1, createdAt: -1 })
    .toArray()

  return NextResponse.json({ tasks })
}

// POST — create a remediation task (AI-generated or manual)
export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const body = await req.json()
  // SECURITY FIX: orgId must come from the verified session, never the client-supplied
  // body -- previously this let any authenticated user create remediation tasks
  // attributed to an arbitrary org.
  const { frameworkId, controlId, title, description, priority, steps, dueDate } = body
  const orgId = claims.activeOrgId

  if (!orgId || !frameworkId || !controlId || !title)
    return NextResponse.json({ error: 'orgId, frameworkId, controlId, title required' }, { status: 400 })

  const col = await getUserCollection(await getOrgRegion(orgId), 'remediation_tasks')
  const now = new Date().toISOString()

  const { insertedId } = await col.insertOne({
    orgId, frameworkId, controlId, title,
    description:   description || '',
    priority:      priority || 'medium',
    status:        'pending',
    steps:         steps || [],
    currentStep:   0,
    dueDate:       dueDate || null,
    generatedFrom: { contextSnapshot: {} },
    createdAt:     now,
    updatedAt:     now,
  })

  // Link to org_control
  const ctrlCol = await getUserCollection(await getOrgRegion(orgId), 'org_controls')
  await ctrlCol.updateOne(
    { orgId, frameworkId, controlId },
    {
      $push: { remediationTaskIds: insertedId.toString() } as any,
      $set:  { status: 'in_progress', updatedAt: now }
    },
    { upsert: true }
  )

  return NextResponse.json({ ok: true, taskId: insertedId.toString() })
}

// PATCH — update task status or advance step
export async function PATCH(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  // SECURITY FIX: orgId must come from the verified session, never the client-supplied
  // body -- previously let any authenticated user update another org's remediation task
  // by guessing/knowing its taskId.
  const { taskId, status, currentStep } = await req.json()
  const orgId = claims.activeOrgId
  const col = await getUserCollection(await getOrgRegion(orgId), 'remediation_tasks')
  const { ObjectId } = require('mongodb')

  await col.updateOne(
    { _id: new ObjectId(taskId), orgId },
    { $set: {
      ...(status !== undefined      && { status }),
      ...(currentStep !== undefined && { currentStep }),
      updatedAt: new Date().toISOString(),
      ...(status === 'completed'    && { completedAt: new Date().toISOString() }),
    }}
  )

  return NextResponse.json({ ok: true })
}
