import { NextRequest, NextResponse } from 'next/server'
import { getUserCollection } from '@prvis/db'

// GET /api/vendor-token/[token] — validate token, return questionnaire metadata
export async function GET(req: NextRequest, { params }: { params: { token: string } }) {
  const { token } = params

  // Decode token payload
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
    return NextResponse.json({ error: 'This link has expired. Please contact the organisation that sent it.' }, { status: 410 })
  }

  // Load questionnaire metadata (not full responses)
  const col = await getUserCollection(payload.region || 'us', 'questionnaires') // token orgId determines region
  const questionnaire = await col.findOne(
    { _id: payload.questionnaireId, orgId: payload.orgId },
    { projection: { vendorType: 1, riskLevel: 1, orgId: 1 } }
  )

  if (!questionnaire) {
    return NextResponse.json({ error: 'Questionnaire not found.' }, { status: 404 })
  }

  return NextResponse.json({
    questionnaireId: payload.questionnaireId,
    vendorType:      questionnaire.vendorType,
    riskLevel:       questionnaire.riskLevel,
    requestingOrg:   payload.orgId,
    validUntil:      payload.validUntil,
  })
}
