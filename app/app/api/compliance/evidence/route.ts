export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'

// GET — evidence for a specific control
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { searchParams } = req.nextUrl
  // SECURITY FIX: was `searchParams.get('orgId') || claims.activeOrgId` -- let any
  // authenticated user read another org's evidence by supplying its orgId in the query.
  const orgId       = claims.activeOrgId
  const frameworkId = searchParams.get('frameworkId')
  const controlId   = searchParams.get('controlId')
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'read', 'document', frameworkId || undefined)
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const col   = await getUserCollection(await getOrgRegion(orgId), 'evidence')
  const query: any = { orgId }
  if (frameworkId && controlId) {
    query['controlIds'] = { $elemMatch: { frameworkId, controlId } }
  }

  const evidence = await col.find(query).sort({ createdAt: -1 }).toArray()
  return NextResponse.json({ evidence })
}

// POST — add evidence to a control (manual upload or AI-generated content)
export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const body = await req.json()
  // SECURITY FIX: was destructured directly from the client body -- let any authenticated
  // user attach evidence to another org's controls.
  const {
    controlIds, type, title, description,
    content, fileName, fileUrl, mimeType, expiresAt,
    approvedBy, approvedAt
  } = body
  const orgId = claims.activeOrgId

  if (!orgId || !controlIds?.length || !type || !title)
    return NextResponse.json({ error: 'orgId, controlIds, type, title required' }, { status: 400 })

  const col = await getUserCollection(await getOrgRegion(orgId), 'evidence')
  const now = new Date().toISOString()

  // Supersede previous versions for same control(s)
  await col.updateMany(
    { orgId, 'controlIds': { $elemMatch: { $in: controlIds } }, status: 'current' },
    { $set: { status: 'superseded' } }
  )

  const { insertedId } = await col.insertOne({
    orgId, controlIds, type, title, description: description || '',
    status:        'current',
    content:       content || null,
    fileName:      fileName || null,
    fileUrl:       fileUrl || null,
    mimeType:      mimeType || null,
    approvedBy:    approvedBy || null,
    approvedAt:    approvedAt || null,
    collectedDate: now,
    expiresAt:     expiresAt || null,
    version:       1,
    uploadedBy:    claims.sub,
    createdAt:     now,
  })

  // Update org_controls to link evidence and set status
  const orgControlsCol = await getUserCollection(await getOrgRegion(orgId), 'org_controls')
  for (const { frameworkId, controlId } of controlIds) {
    await orgControlsCol.updateOne(
      { orgId, frameworkId, controlId },
      {
        $push:  { evidenceIds: insertedId.toString() } as any,
        $set:   { status: type === 'ai_generated' && !approvedAt ? 'in_progress' : 'passing',
                  updatedAt: now }
      },
      { upsert: true }
    )
  }

  return NextResponse.json({ ok: true, evidenceId: insertedId.toString() })
}
