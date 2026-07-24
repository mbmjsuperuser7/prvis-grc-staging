export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.activeOrgId || claims.organization?.id
  const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  const col    = await getUserCollection(region, 'questionnaires')
  const q      = await col.findOne({ _id: params.id, orgId })
  if (!q) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!q.vendorResponses || !Object.keys(q.vendorResponses).length)
    return NextResponse.json({ error: 'No responses to analyse' }, { status: 400 })

  const responseSummary = Object.entries(q.vendorResponses)
    .slice(0, 40)
    .map(([qId, answer]) => `Q: ${qId}\nA: ${answer}`)
    .join('\n\n')

  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514', max_tokens: 2000,
      system: 'You are a senior information security analyst specialising in vendor risk management.',
      messages: [{ role: 'user', content:
        `Analyse this vendor security questionnaire for ${q.vendorName} (${q.vendorType}, ${q.riskLevel} risk).\n\nResponses:\n${responseSummary}\n\nProvide:\n1. EXECUTIVE SUMMARY (3 sentences, recommendation: Approve/Conditional/Reject)\n2. RED FLAGS (specific concerning answers)\n3. STRENGTHS (positive controls evidenced)\n4. GAPS (missing controls, unanswered areas)\n5. FOLLOW-UP QUESTIONS (3-5 specific questions)\n6. RISK RATING: Confirm or challenge ${q.riskLevel} rating\n7. NEXT STEPS for the customer`
      }]
    })
  })
  const data     = await r.json()
  const analysis = data.content?.[0]?.text || ''
  await col.updateOne({ _id: params.id, orgId }, { $set: { aiAnalysis: analysis, analysedAt: new Date().toISOString() } })
  return NextResponse.json({ ok: true, analysis })
}
