export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { FEATURES, hasFeature } from '@prvis/entitlements'

export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { orgId } = session as any

  // Check all GRC features in parallel
  const featureEntries = Object.entries(FEATURES.grc)
  const results = await Promise.all(
    featureEntries.map(async ([key, meta]) => {
      if (meta.free) return [key, true]
      const allowed = await hasFeature(orgId, 'grc', key)
      return [key, allowed]
    })
  )

  const features = Object.fromEntries(results)
  return NextResponse.json({ features })
}
