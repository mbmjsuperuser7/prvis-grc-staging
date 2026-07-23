export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { ObjectId } from 'mongodb'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  try {
    const col = await getUserCollection(claims.region || 'us', 'questionnaires')
    const q   = await col.findOne({ _id: new ObjectId(params.id), userId: claims.sub })
    if (!q) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ questionnaire: { ...q, _id: q._id.toString() } })
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  try {
    const body = await req.json()
    const allowed = ['status','reviewNote','reviewedAt','internalNotes']
    const update: Record<string,any> = {}
    for (const k of allowed) { if (k in body) update[k] = body[k] }
    const col = await getUserCollection(claims.region || 'us', 'questionnaires')
    await col.updateOne(
      { _id: new ObjectId(params.id), userId: claims.sub },
      { $set: { ...update, updatedAt: new Date().toISOString() } }
    )
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ error: 'Failed' }, { status: 500 }) }
}
