export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'
import { ObjectId } from 'mongodb'
import crypto from 'crypto'

/**
 * vendors collection schema:
 * {
 *   _id, orgId, name, email, contactName, domain, status, category,
 *   inviteToken, inviteTokenExpiry, invitesentAt,
 *   registeredAt, lastAssessmentAt,
 *   questionnaireIds: [],
 *   riskScore: null | number,
 *   createdAt, updatedAt, createdBy
 * }
 */

// GET /api/vendors — list vendors for org
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId = claims.activeOrgId || claims.organization?.id
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'read', 'vendor')
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const col   = await getUserCollection(await getOrgRegion(orgId), 'vendors')  // FIXED: was claims.region
  const vendors = await col.find({ orgId }).sort({ createdAt: -1 }).limit(100).toArray()
  return NextResponse.json({ vendors })
}

// POST /api/vendors — create vendor + send invite
export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.activeOrgId || claims.organization?.id
  const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region

  const { name, email, contactName, domain, category } = await req.json()
  if (!name || !email) return NextResponse.json({ error: 'name and email required' }, { status: 400 })

  // Check if vendor already exists for this org
  const col = await getUserCollection(region, 'vendors')
  const existing = await col.findOne({ orgId, email: email.toLowerCase() })
  if (existing) return NextResponse.json({ error: 'Vendor with this email already exists' }, { status: 409 })

  // Generate invite token (expires in 7 days)
  const inviteToken       = crypto.randomBytes(32).toString('hex')
  const inviteTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

  const vendor = {
    orgId,
    name:              name.trim(),
    email:             email.toLowerCase().trim(),
    contactName:       contactName?.trim() || null,
    domain:            domain?.trim() || null,
    category:          category || 'general',
    status:            'invited',
    inviteToken,
    inviteTokenExpiry,
    inviteSentAt:      new Date().toISOString(),
    registeredAt:      null,
    lastAssessmentAt:  null,
    questionnaireIds:  [],
    riskScore:         null,
    createdAt:         new Date().toISOString(),
    updatedAt:         new Date().toISOString(),
    createdBy:         claims.sub,
  }

  const { insertedId } = await col.insertOne(vendor)

  // Invite URL for vendor to register
  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://grc.prvis.com'}/vendor/register?token=${inviteToken}`

  return NextResponse.json({ ok: true, vendorId: insertedId.toString(), inviteUrl, vendor: { ...vendor, _id: insertedId } })
}
