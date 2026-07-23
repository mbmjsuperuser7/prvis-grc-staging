import { NextRequest, NextResponse } from 'next/server'
import { getUserCollection } from '@prvis/db'
import { calculateRiskScore } from '@/lib/risk/calculator'

// POST /api/vendor-token/[token]/submit
export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  const { token } = params

  let payload: any
  try {
    const parts    = token.split('.')
    if (parts.length !== 2) throw new Error('malformed')
    const [payloadB64, sig] = parts
    const { createHmac } = require('crypto')
    const secret   = process.env.SESSION_SECRET || ''
    const expected = createHmac('sha256', secret).update(payloadB64).digest('base64url')
    if (sig !== expected) return NextResponse.json({ error: 'Invalid token' }, { status: 400 })
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString())
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 400 })
  }

  if (new Date(payload.validUntil) < new Date()) {
    return NextResponse.json({ error: 'Link has expired' }, { status: 410 })
  }

  const { vendorName, vendorContact, answers } = await req.json()

  const col = await getUserCollection(payload.region || 'us', 'questionnaires')

  // Calculate risk score from responses
  let riskScore = null
  try {
    riskScore = await calculateRiskScore({
      orgId:     payload.orgId,
      region:    payload.region || 'us',
      responses: answers,
      riskLevel: payload.riskLevel || 'Medium',
    })
  } catch {}

  // Save vendor responses to the questionnaire
  await col.updateOne(
    { _id: payload.questionnaireId, orgId: payload.orgId },
    {
      $set: {
        vendorResponses:  answers,
        vendorName:       vendorName,
        vendorContact:    vendorContact,
        status:           'submitted',
        riskScore:        riskScore,
        submittedAt:      new Date(),
        vendorEmail:      payload.vendorEmail,
        updatedAt:        new Date(),
      },
      $push: {
        auditTrail: {
          event:     'vendor_submitted',
          actor:     payload.vendorEmail,
          timestamp: new Date(),
          detail:    `Vendor ${vendorName} submitted responses via share link`,
        } as any
      }
    }
  )

  // Mark token as used
  const tokens = await getUserCollection(payload.region || 'us', 'vendor_tokens')
  await tokens.updateOne({ token }, { $set: { usedAt: new Date(), status: 'submitted' } })

  return NextResponse.json({ ok: true })
}
