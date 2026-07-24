export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { ObjectId } from 'mongodb'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  // SECURITY FIX: this route previously filtered ONLY by _id, with no orgId check at
  // all -- any authenticated user could fetch ANY org's vendor record just by knowing
  // or guessing its id. The sibling /api/vendors (list) route already correctly
  // scopes by orgId; this one didn't. Also fixed: region now derives from the org's
  // own stored value, not the logged-in user's own region.
  const orgId = claims.activeOrgId || claims.organization?.id
  const col = await getUserCollection(await getOrgRegion(orgId), 'vendors')
  try {
    const vendor = await col.findOne({ _id: new ObjectId(params.id), orgId })
    if (!vendor) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ vendor })
  } catch {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
  }
}
