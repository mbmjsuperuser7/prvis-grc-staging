export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { ObjectId } from 'mongodb'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const col = await getUserCollection(claims.region || 'us', 'vendors')
  try {
    const vendor = await col.findOne({ _id: new ObjectId(params.id) })
    if (!vendor) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ vendor })
  } catch {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
  }
}
