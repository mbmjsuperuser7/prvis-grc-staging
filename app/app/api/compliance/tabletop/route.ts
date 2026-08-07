export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection, getIdentityCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'

const SCENARIO_TYPES = [
  { id:'ransomware',          label:'Ransomware attack on production' },
  { id:'data_breach',         label:'Data breach — customer data exfiltrated' },
  { id:'insider_threat',      label:'Insider threat — employee data exfiltration' },
  { id:'vendor_breach',       label:'Third-party/vendor security incident' },
  { id:'availability',        label:'Major availability incident / service outage' },
  { id:'supply_chain',        label:'Software supply chain compromise' },
  { id:'account_takeover',    label:'Privileged account compromise' },
  { id:'phishing',            label:'Targeted phishing campaign' },
]

// GET — list exercises or generate new scenario
export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.activeOrgId || claims.organization?.id
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'read', 'document')
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const col    = await getUserCollection(await getOrgRegion(orgId), 'tabletop_exercises')  // FIXED: was claims.region
  const exercises = await col.find({ orgId }).sort({ createdAt:-1 }).limit(20).toArray()
  return NextResponse.json({ exercises, scenarioTypes: SCENARIO_TYPES })
}

// POST — generate a new tabletop exercise
export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const orgId  = claims.activeOrgId || claims.organization?.id
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })
  const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  const { scenarioType, frameworkId } = await req.json()

  const gate = await requireAccess(claims, 'grc', 'write', 'document', frameworkId || undefined)
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  // Load org context
  const ctxCol  = await getUserCollection(region, 'org_context')
  const context = await ctxCol.findOne({ orgId }) || {}
  const orgs    = await getIdentityCollection('orgs')
  const org     = await orgs.findOne({ _id: orgId as any })

  const scenarioLabel = SCENARIO_TYPES.find(s => s.id === scenarioType)?.label || scenarioType

  const prompt = `You are a senior information security consultant running a tabletop exercise for ${org?.name || 'an organisation'}.

Organisation context:
- Industry: ${context.industry || 'Technology'}
- Size: ${context.size || 'Unknown'}
- Technology stack: ${Array.isArray(context.technology) ? context.technology.join(', ') : 'Cloud-based'}
- Data types: ${Array.isArray(context.dataTypes) ? context.dataTypes.join(', ') : 'Business data'}
- Customer types: ${Array.isArray(context.customerTypes) ? context.customerTypes.join(', ') : 'Enterprise B2B'}
- Geography: ${Array.isArray(context.geography) ? context.geography.join(', ') : 'Global'}
- Regulations: ${Array.isArray(context.regulations) ? context.regulations.join(', ') : 'General'}
- Framework: ${frameworkId || 'SOC 2'}

Scenario type: ${scenarioLabel}

Generate a realistic tabletop exercise in this EXACT JSON format:
{
  "title": "scenario title",
  "summary": "2-3 sentence summary of the incident",
  "objective": "what this exercise tests",
  "duration": "estimated duration in minutes",
  "participants": ["CISO", "Engineering Lead", "Legal", "Communications"],
  "steps": [
    {
      "id": 1,
      "timeOffset": "T+0 hours",
      "situation": "what has just happened — be specific to their actual technology",
      "injectDetails": "additional technical details the facilitator provides",
      "questions": [
        "Question 1 for the team?",
        "Question 2 for the team?"
      ],
      "expectedActions": ["Action 1", "Action 2"],
      "facilitatorNotes": "what gaps this step is testing, what a good response looks like",
      "controlsTestedIds": ["cc7.3", "a5.24"]
    }
  ],
  "debriefQuestions": ["Q1", "Q2", "Q3"],
  "commonGaps": ["Gap 1", "Gap 2"],
  "regulatoryConsiderations": "notification timelines and regulatory obligations specific to this org"
}

Make every step specific to this organisation's actual technology and customer obligations. A ransomware attack on a ${context.technology?.[0] || 'cloud'} environment looks different from a generic scenario. Include 5-7 steps covering 0-72 hours.`

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514', max_tokens: 3000,
      system: 'You are a senior information security consultant. Respond ONLY with valid JSON matching the exact schema requested. No preamble, no markdown, no backticks.',
      messages: [{ role: 'user', content: prompt }]
    })
  })

  const data = await response.json()
  let scenario: any = {}
  try {
    const text = data.content?.[0]?.text || '{}'
    scenario   = JSON.parse(text.replace(/```json|```/g,'').trim())
  } catch {
    return NextResponse.json({ error: 'Scenario generation failed' }, { status: 500 })
  }

  // Store the exercise
  const col = await getUserCollection(region, 'tabletop_exercises')
  const now = new Date().toISOString()
  const { insertedId } = await col.insertOne({
    orgId, scenarioType, frameworkId, scenario,
    status: 'not_started',
    currentStep: 0,
    participants: [],
    decisions: [],
    gaps: [],
    createdAt: now, updatedAt: now,
  })

  return NextResponse.json({ ok: true, exerciseId: insertedId.toString(), scenario })
}
