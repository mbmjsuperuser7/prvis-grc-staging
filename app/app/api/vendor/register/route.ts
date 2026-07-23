export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getUserCollection } from '@prvis/db'

// GET — validate invite token
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  if (!token) return NextResponse.json({ error: 'Token required' }, { status: 400 })

  // Search all regions for this token
  for (const region of ['us', 'eu', 'apac']) {
    try {
      const col    = await getUserCollection(region, 'vendors')
      const vendor = await col.findOne({ inviteToken: token })
      if (!vendor) continue
      if (new Date(vendor.inviteTokenExpiry) < new Date()) {
        return NextResponse.json({ error: 'Invite link has expired' }, { status: 410 })
      }
      return NextResponse.json({
        ok: true,
        vendor: { name: vendor.name, orgId: vendor.orgId, email: vendor.email, category: vendor.category }
      })
    } catch {}
  }
  return NextResponse.json({ error: 'Invalid or expired invite link' }, { status: 404 })
}

// POST — vendor completes registration
export async function POST(req: NextRequest) {
  const { token, contactName, phone, address, website, companySize, certifications } = await req.json()
  if (!token) return NextResponse.json({ error: 'Token required' }, { status: 400 })

  for (const region of ['us', 'eu', 'apac']) {
    try {
      const col    = await getUserCollection(region, 'vendors')
      const vendor = await col.findOne({ inviteToken: token })
      if (!vendor) continue
      if (new Date(vendor.inviteTokenExpiry) < new Date()) {
        return NextResponse.json({ error: 'Invite link has expired' }, { status: 410 })
      }
      await col.updateOne(
        { inviteToken: token },
        { $set: {
          contactName:    contactName?.trim() || vendor.contactName,
          phone:          phone?.trim() || null,
          address:        address?.trim() || null,
          website:        website?.trim() || null,
          companySize:    companySize || null,
          certifications: certifications || [],
          status:         'registered',
          registeredAt:   new Date().toISOString(),
          updatedAt:      new Date().toISOString(),
          // Keep token so existing questionnaire links still work
        }}
      )
      return NextResponse.json({ ok: true })
    } catch {}
  }
  return NextResponse.json({ error: 'Invalid invite token' }, { status: 404 })
}
