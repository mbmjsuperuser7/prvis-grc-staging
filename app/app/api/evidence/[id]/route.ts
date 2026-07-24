export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims }       from '@/lib/session'
import { getOrgCollection }       from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { getPresignedDownloadUrl } from '@prvis/storage'

// GET — confirm upload complete, get download URL
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.orgId
  // FIXED: was claims.region (logged-in user's own) -- org-scoped data must use the ORG's own region
  const region = await getOrgRegion(orgId)
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const col  = await getOrgCollection(region, 'evidence_registry', orgId)
  const item = await col.findOne({ evidenceId: params.id })
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let downloadUrl: string | null = null
  if (item.storageKey) {
    try {
      downloadUrl = await getPresignedDownloadUrl({
        orgId, region: region as any,
        key: item.storageKey, filename: item.filename,
        expiresIn: 3600,
      })
    } catch {}
  }

  return NextResponse.json({ evidence: item, downloadUrl })
}

// PATCH — mark upload complete, update status
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.orgId
  // FIXED: was claims.region (logged-in user's own) -- org-scoped data must use the ORG's own region
  const region = await getOrgRegion(orgId)
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const { status, title, description, expiresAt } = await req.json()
  const col = await getOrgCollection(region, 'evidence_registry', orgId)
  await col.updateOne(
    { evidenceId: params.id },
    { $set: { ...(status && { status }), ...(title && { title }),
               ...(description && { description }), ...(expiresAt && { expiresAt }),
               updatedAt: new Date().toISOString() } }
  )

  // Update evidence count on linked controls
  const ctrl = await getOrgCollection(region, 'controls', orgId)
  const item = await (await getOrgCollection(region, 'evidence_registry', orgId))
    .findOne({ evidenceId: params.id })
  if (item?.controlIds) {
    for (const cid of item.controlIds) {
      const count = await (await getOrgCollection(region, 'evidence_registry', orgId))
        .countDocuments({ controlIds: cid, status: 'valid' })
      await ctrl.updateOne({ pcfControlId: cid }, { $set: { evidenceCount: count } })
    }
  }

  return NextResponse.json({ ok: true })
}

// DELETE — remove evidence
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.orgId
  // FIXED: was claims.region (logged-in user's own) -- org-scoped data must use the ORG's own region
  const region = await getOrgRegion(orgId)
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const col = await getOrgCollection(region, 'evidence_registry', orgId)
  // Soft delete — mark superseded (evidence must not be hard-deleted per NFR-GRC-003)
  await col.updateOne(
    { evidenceId: params.id },
    { $set: { status: 'superseded', deletedAt: new Date().toISOString(),
               deletedBy: claims.sub } }
  )
  return NextResponse.json({ ok: true })
}
