import { createHmac } from 'crypto'
/**
 * POST /api/vendor-token
 * Org admin generates a share link for a vendor to fill in their questionnaire.
 * Vendor does not need a Prvis account.
 * Creates a time-limited PBAC policy + a signed JWT token for the vendor.
 *
 * GET /api/vendor-token/[token] — validates token, returns questionnaire access
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { can, grantVendorToken } from '@prvis/pbac'
import { hasFeature } from '@prvis/entitlements'
import { getUserCollection } from '@prvis/db'

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { userId, orgId, activeOrgId, region } = session as any
  const effectiveOrgId = activeOrgId || orgId
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const entitled = await hasFeature(orgId, 'grc', 'access').catch(() => false)
  if (!entitled) return NextResponse.json({ error: 'Org not entitled to grc' }, { status: 403 })

  // Must have write access to questionnaires in this org
  const allowed = await can(userId, orgId, 'grc', 'write', 'questionnaire')
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { questionnaireId, vendorEmail, validDays = 14, notes } = await req.json()

  if (!questionnaireId || !vendorEmail) {
    return NextResponse.json({ error: 'questionnaireId and vendorEmail are required' }, { status: 400 })
  }

  // Verify the questionnaire belongs to this org
  const col = await getUserCollection(region, 'questionnaires')
  const questionnaire = await col.findOne({ _id: questionnaireId, orgId })
  if (!questionnaire) return NextResponse.json({ error: 'Questionnaire not found' }, { status: 404 })

  const validUntil = new Date(Date.now() + validDays * 86400_000).toISOString()

  // Create PBAC policy for this vendor
  await grantVendorToken({
    vendorEmail,
    orgId,
    questionnaireId,
    validUntil,
    grantedBy: userId,
    notes,
  })

  // Generate HMAC-SHA256 signed token (not plain base64)
  const tokenPayload = {
    vendorEmail,
    questionnaireId,
    orgId,
    region,
    validUntil,
    issued: new Date().toISOString(),
  }
  const payloadB64 = Buffer.from(JSON.stringify(tokenPayload)).toString('base64url')
  const secret     = process.env.SESSION_SECRET || ''
  const sig        = createHmac('sha256', secret).update(payloadB64).digest('base64url')
  const token      = `${payloadB64}.${sig}`

  // Store token record for lookup
  const tokens = await getUserCollection(region, 'vendor_tokens')
  await tokens.insertOne({
    token,
    vendorEmail,
    questionnaireId,
    orgId,
    validUntil,
    grantedBy: userId,
    notes,
    createdAt: new Date(),
    usedAt: null,
  })

  // Update questionnaire with shared vendor record
  await col.updateOne(
    { _id: questionnaireId as any },
    {
      $push: {
        sharedWithVendors: {
          email: vendorEmail,
          token,
          validUntil,
          sharedAt: new Date(),
          sharedBy: userId,
          status: 'pending',
        } as any
      }
    }
  )

  const shareUrl = `${process.env.NEXT_PUBLIC_GRC_URL || 'https://grc.prvis.com'}/vendor/${token}`

  return NextResponse.json({ token, shareUrl, validUntil }, { status: 201 })
}
