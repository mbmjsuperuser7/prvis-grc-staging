import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const roles = claims.realm_access?.roles || []
  if (claims.staffRole !== 'global_admin' && !roles.includes('global_admin')) {
    return NextResponse.json({ error: 'Global administrator access required' }, { status: 403 })
  }
  return new Response(null, { status: 303, headers: { Location: '/connectors?tab=library', 'Cache-Control': 'no-store' } })
}
