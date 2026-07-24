export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { getIdentityCollection } from '@prvis/db'

// Personal-account questionnaire quota status -- used to show a "your quota expires
// soon" banner in the vendor section. 2 per quarter, lapses if unused (no carry-
// forward), confirmed and corrected directly rather than assumed: see prvis-grc's
// own GOALS.md for the full verbatim back-and-forth this was built from.
export async function GET(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  if (session.accountType !== 'personal' && session.orgId) {
    // Enterprise/org accounts don't have this quota at all -- nothing to report.
    return NextResponse.json({ applies: false })
  }

  const users   = await getIdentityCollection('users')
  const dbUser  = await users.findOne({ kcUserId: session.userId })
  const now     = new Date()
  const quarterNum = Math.ceil((now.getMonth() + 1) / 3)
  const quarterKey = `${now.getFullYear()}-Q${quarterNum}`

  const usage = dbUser?.personalUsage
  const usedThisQuarter = usage?.quarterKey === quarterKey ? (usage?.assessmentsCreated || 0) : 0
  const remaining = Math.max(0, 2 - usedThisQuarter)

  // Quarter end date -- Q1 ends Mar 31, Q2 Jun 30, Q3 Sep 30, Q4 Dec 31.
  const quarterEndMonth = quarterNum * 3 // 3, 6, 9, 12 (1-indexed month AFTER end = day 0 trick below)
  const quarterEnd = new Date(now.getFullYear(), quarterEndMonth, 0, 23, 59, 59)
  const daysUntilExpiry = Math.ceil((quarterEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  return NextResponse.json({
    applies: true,
    remaining,
    quarterKey,
    quarterEnd: quarterEnd.toISOString(),
    daysUntilExpiry,
    showBanner: remaining > 0 && daysUntilExpiry <= 15,
  })
}
