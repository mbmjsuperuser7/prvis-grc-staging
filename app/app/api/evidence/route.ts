export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims }  from '@/lib/session'
import { getOrgCollection }  from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { getPresignedUploadUrl } from '@prvis/storage'
import { requireAccess } from '@prvis/pbac'
import { randomUUID } from 'crypto'

// GET /api/evidence?controlId=pcf:ac:mfa-privileged
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId     = claims.orgId
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'read', 'document')
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  // FIXED: was claims.region (the logged-in user's own region) -- org-scoped data must
  // be keyed by the ORG's own stable region, not whichever employee happens to log in.
  const region    = await getOrgRegion(orgId)
  const controlId = req.nextUrl.searchParams.get('controlId')

  const col    = await getOrgCollection(region, 'evidence_registry', orgId)
  const filter = controlId ? { controlIds: controlId } : {}
  const items  = await col.find(filter).sort({ createdAt: -1 }).toArray()
  return NextResponse.json({ evidence: items })
}

// POST /api/evidence — get presigned upload URL
export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.orgId
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })
  const region = await getOrgRegion(orgId)

  const { controlId, filename, contentType, title, description, type } = await req.json()
  if (!controlId || !filename) return NextResponse.json({ error: 'controlId and filename required' }, { status: 400 })

  const evidenceId = randomUUID()

  // Get presigned URL for direct upload from browser → MinIO
  let uploadUrl: string | null = null
  let storageKey: string | null = null
  try {
    const result = await getPresignedUploadUrl({
      orgId, controlId, region: region as any,
      filename, contentType: contentType || 'application/octet-stream',
      expiresIn: 900, // 15 min
    })
    uploadUrl  = result.url
    storageKey = result.key
  } catch (e) {
    console.error('Storage presign error:', e)
    // Continue without storage — manual link evidence still works
  }

  // Create evidence registry entry
  const col  = await getOrgCollection(region, 'evidence_registry', orgId)
  const now  = new Date().toISOString()
  const item = {
    evidenceId,
    controlIds:    [controlId],
    title:         title || filename,
    description:   description || '',
    type:          type || 'file',
    source:        'manual_upload',
    filename,
    contentType:   contentType || 'application/octet-stream',
    storageKey,
    storageRegion: region,
    status:        uploadUrl ? 'pending_upload' : 'valid',
    uploadedBy:    claims.sub,
    collectedAt:   now,
    createdAt:     now,
    updatedAt:     now,
  }
  await col.insertOne(item)

  return NextResponse.json({ ok: true, evidenceId, uploadUrl, storageKey })
}
