import { NextRequest, NextResponse } from 'next/server'
import { getSessionFromReq } from '@/lib/session'
import { evaluate } from 'mathjs'

export async function POST(req: NextRequest) {
  const session = await getSessionFromReq(req)
  if (!session) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { formula, likelihood, impact } = await req.json()

  try {
    const result = Number(evaluate(formula, {
      likelihood:           Number(likelihood) || 3,
      impact:               Number(impact)     || 3,
      control_coverage_pct: 0.7,
      asset_criticality:    3,
    }))
    if (!isFinite(result)) throw new Error('Formula produced a non-finite result')
    return NextResponse.json({ result: Math.round(result * 100) / 100 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
