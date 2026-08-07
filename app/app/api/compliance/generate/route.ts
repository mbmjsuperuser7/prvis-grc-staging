export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection, getIdentityCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'

type GenerationType =
  | 'risk_assessment'
  | 'policy_information_security'
  | 'policy_acceptable_use'
  | 'policy_incident_response'
  | 'policy_access_control'
  | 'policy_change_management'
  | 'policy_vendor_management'
  | 'threat_model'
  | 'tabletop_scenario'
  | 'remediation_steps'
  | 'soa'                      // Statement of Applicability (ISO 27001)
  | 'isms_review_agenda'
  | 'bcp_dr_plan'

const GENERATION_PROMPTS: Record<GenerationType, (ctx: any) => string> = {
  risk_assessment: (ctx) => `You are a senior information security consultant generating a risk assessment for ${ctx.orgName}.

Context:
- Industry: ${ctx.industry}
- Company size: ${ctx.size}
- Technology stack: ${ctx.technology?.join(', ')}
- Data types processed: ${ctx.dataTypes?.join(', ')}
- Customer types: ${ctx.customerTypes?.join(', ')}
- Geography: ${ctx.geography}
- Regulatory obligations: ${ctx.regulations?.join(', ')}
- Current certifications: ${ctx.certifications?.join(', ') || 'None'}

Generate a comprehensive information security risk assessment in markdown format. Include:
1. Executive summary (2-3 sentences)
2. Risk assessment methodology (likelihood 1-5, impact 1-5, score = L×I)
3. Risk register with minimum 15 risks specific to this organisation:
   - Risk ID, Risk description, Threat source, Vulnerability, Likelihood (1-5), Impact (1-5), Score, Rating (Low/Medium/High/Critical), Current controls, Treatment (Accept/Mitigate/Transfer/Avoid)
4. Top 5 priority risks requiring immediate attention
5. Risk treatment summary

Make every risk specific to this organisation's actual context. Do not use generic risks that could apply to any company.`,

  policy_information_security: (ctx) => `You are a senior information security consultant writing an Information Security Policy for ${ctx.orgName}.

Context:
- Industry: ${ctx.industry}
- Technology stack: ${ctx.technology?.join(', ')}
- Auth method: ${ctx.authMethod || 'SSO with MFA'}
- Remote work: ${ctx.remoteWork ? 'Yes' : 'No'}
- Data types: ${ctx.dataTypes?.join(', ')}
- Regulatory obligations: ${ctx.regulations?.join(', ')}
- Framework: ${ctx.framework}

Write a complete, professional Information Security Policy in markdown. This policy must:
1. Reflect ${ctx.orgName}'s actual technology and processes — not generic boilerplate
2. Be suitable for ISO 27001 Annex A 5.1 and SOC 2 CC5.3 evidence
3. Include: purpose, scope, policy statements, roles and responsibilities, review cycle
4. Reference actual systems and controls used (e.g. if using Okta, reference Okta; if AWS, reference AWS)
5. Be written in clear business language, not legal jargon

The policy should be specific enough that an auditor reading it can verify it against the organisation's actual controls.`,

  tabletop_scenario: (ctx) => `You are a senior information security consultant facilitating a tabletop exercise for ${ctx.orgName}.

Context:
- Industry: ${ctx.industry}
- Technology stack: ${ctx.technology?.join(', ')}
- Data types: ${ctx.dataTypes?.join(', ')}
- Customer types: ${ctx.customerTypes?.join(', ')}
- Team size: ${ctx.size}
- Framework: ${ctx.framework}
- Scenario type: ${ctx.scenarioType || 'ransomware'}

Generate a realistic tabletop exercise scenario. Include:
1. Scenario title and summary
2. Initial situation (realistic for this organisation's actual stack)
3. Timeline of events (6-8 decision points over 0-72 hours)
4. For each decision point:
   - What has just happened
   - Who needs to be involved
   - Key questions the team must answer
   - What the right answer looks like (for facilitator only)
   - Controls being tested
5. Debrief questions
6. Gaps commonly identified in this type of exercise

Make the scenario specific to ${ctx.orgName}'s technology (e.g. if they use AWS, the incident involves their AWS environment). Do not use generic scenarios.`,

  isms_review_agenda: (ctx) => `You are generating an ISMS Management Review agenda for ${ctx.orgName} in line with ISO 27001:2022 clause 9.3.

Context:
- Organisation: ${ctx.orgName}
- Review date: ${ctx.reviewDate || new Date().toLocaleDateString('en-GB')}
- Last review date: ${ctx.lastReviewDate || 'First review'}
- Open nonconformities: ${ctx.openNCs || 0}
- Controls passing: ${ctx.controlsStats?.passing || 0} / ${ctx.controlsStats?.total || 0}
- Open risks above threshold: ${ctx.highRisks || 0}
- Incidents since last review: ${ctx.incidents || 0}
- Open actions from last review: ${ctx.openActions || 0}

Generate a structured management review agenda compliant with ISO 27001 clause 9.3.2 mandatory inputs. Include:
1. Meeting details (proposed agenda with time allocations)
2. Required agenda items per clause 9.3.2:
   - Status of previous actions
   - Changes in external/internal issues
   - Information security performance (nonconformities, monitoring, audit results)
   - Fulfilment of information security objectives
   - Status of risk assessment and treatment
3. Pre-read items (what attendees should review before the meeting)
4. Expected outputs per clause 9.3.3
5. Action item template for capturing decisions

This is a working document for the CISO/security lead to use directly.`,

  remediation_steps: (ctx) => `You are a senior information security consultant generating remediation steps for a failing control.

Organisation: ${ctx.orgName}
Technology stack: ${ctx.technology?.join(', ')}
Framework: ${ctx.frameworkId}
Control: ${ctx.controlId} — ${ctx.controlName}
Why it's failing: ${ctx.finding}
Current configuration: ${JSON.stringify(ctx.currentConfig || {})}

Generate step-by-step remediation instructions that are:
1. Specific to this organisation's actual technology stack
2. Ordered by priority (most impactful first)
3. Include exact commands, API calls, or UI steps where applicable
4. Identify which steps Prvis can automate vs which require human action
5. State exactly what evidence will be collected after each step is completed

Format as numbered steps. Each step: [AUTOMATED/MANUAL] Title — Description — Expected evidence.`,

  threat_model: (ctx) => `You are a senior information security consultant generating a threat model for ${ctx.orgName}.

Context:
- Industry: ${ctx.industry}
- Technology stack: ${ctx.technology?.join(', ')}
- Data types: ${ctx.dataTypes?.join(', ')}
- Customer types: ${ctx.customerTypes?.join(', ')}
- Geography: ${ctx.geography}
- Team: ${ctx.size}

Generate a threat model using STRIDE methodology. Include:
1. System overview and trust boundaries (based on their actual stack)
2. Assets to protect (specific to their data types and systems)
3. For each asset: threats using STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, DoS, Elevation of Privilege)
4. Top 10 highest-priority threats with likelihood and impact
5. Recommended mitigating controls for each threat
6. Threat actors most relevant to this organisation (based on industry and geography)

Be specific to this organisation. A fintech in Germany has different threats than a healthcare startup in the US.`,

  policy_incident_response: (ctx) => `Write an Incident Response Plan for ${ctx.orgName}.

Technology: ${ctx.technology?.join(', ')}
Industry: ${ctx.industry}
Customer obligations: ${ctx.customerTypes?.join(', ')}
Regulations: ${ctx.regulations?.join(', ')}
Team size: ${ctx.size}
On-call arrangement: ${ctx.onCall || 'Engineering team rotation'}

Write a complete, actionable Incident Response Plan. Include:
1. Incident classification (P1-P4 with examples relevant to their stack)
2. Response team roles and responsibilities
3. Detection and reporting procedure
4. Severity-specific response playbooks
5. Communication templates (internal, customer, regulator)
6. Notification timelines for each regulation in scope
7. Evidence preservation procedure
8. Post-incident review process
9. Contact list template

Make notification timelines specific: GDPR = 72h to DPA, NIS2 = 24h early warning + 72h notification, HIPAA = 60 days.`,

  policy_acceptable_use: (ctx) => `Write an Acceptable Use Policy for ${ctx.orgName}.

Technology: ${ctx.technology?.join(', ')}
Remote work: ${ctx.remoteWork}
Devices: ${ctx.devices?.join(', ') || 'Company and personal devices'}
BYOD: ${ctx.byod ? 'Allowed' : 'Not allowed'}

Write a clear, practical Acceptable Use Policy covering:
1. Scope (which systems, devices, data)
2. Acceptable use of company systems
3. Prohibited activities
4. Device requirements (encryption, screen lock, software)
5. Remote working requirements
6. Internet and email use
7. Social media
8. AI tools usage policy (given ${ctx.orgName} is in a regulated industry)
9. Consequences of violation
10. Acknowledgement requirement`,

  policy_access_control: (ctx) => `Write an Access Control Policy for ${ctx.orgName}.

Identity provider: ${ctx.idp || 'Okta/Entra'}
MFA: ${ctx.mfaEnabled ? 'Required for all users' : 'Not yet enforced'}
Cloud: ${ctx.technology?.filter((t: string) => ['aws','azure','gcp'].includes(t.toLowerCase())).join(', ')}
Admin accounts: ${ctx.adminPolicy || 'Separate from standard user accounts'}

Write a complete Access Control Policy covering:
1. Access control principles (least privilege, need to know, SoD)
2. User account lifecycle (provisioning, review, de-provisioning)
3. Privileged access management
4. MFA requirements
5. Password policy (or passwordless policy if applicable)
6. Remote access controls
7. Third-party and vendor access
8. Access review frequency and process`,

  policy_change_management: (ctx) => `Write a Change Management Policy for ${ctx.orgName}.

Source control: ${ctx.scm || 'GitHub'}
Deployment: ${ctx.cicd || 'GitHub Actions'}
Environments: ${ctx.environments?.join(', ') || 'development, staging, production'}
Team size: ${ctx.size}

Write a Change Management Policy covering:
1. Change categories (standard, normal, emergency)
2. Change request process
3. Review and approval requirements (link to actual GitHub PR process)
4. Testing requirements
5. Rollback procedure
6. Emergency change process
7. Change records and audit trail`,

  policy_vendor_management: (ctx) => `Write a Vendor Management Policy for ${ctx.orgName}.

Critical vendors: ${ctx.criticalVendors?.join(', ') || 'Cloud provider, identity provider, monitoring tools'}
Data shared with vendors: ${ctx.dataTypes?.join(', ')}
Regulations: ${ctx.regulations?.join(', ')}

Write a Vendor Management Policy covering:
1. Vendor risk classification
2. Due diligence requirements by risk tier
3. Security assessment requirements (link to Prvis questionnaire)
4. Contractual requirements
5. Sub-processor management
6. Ongoing monitoring
7. Vendor offboarding`,

  soa: (ctx) => `Generate a Statement of Applicability (SoA) for ${ctx.orgName} for ISO 27001:2022.

Context:
- Industry: ${ctx.industry}
- Scope: ${ctx.ismScope || 'All information processing systems'}
- Technology: ${ctx.technology?.join(', ')}
- Remote work: ${ctx.remoteWork}
- Has own offices: ${ctx.ownOffices}
- Has own development: ${ctx.ownDevelopment}
- Employees: ${ctx.size}

Generate a complete SoA covering all 93 Annex A controls (5.1–8.34). For each control:
- Control ID and name
- Applicable (Yes/No)
- If No: justification (specific to this organisation)
- Implementation status: Implemented / Partial / Planned / Not implemented
- Brief implementation note (where applicable)

Format as a structured markdown table. Exclusions must be credibly justified based on the organisation's context.`,

  bcp_dr_plan: (ctx) => `Write a Business Continuity and Disaster Recovery Plan for ${ctx.orgName}.

Cloud provider: ${ctx.cloudProvider || ctx.technology?.find((t:string) => ['aws','azure','gcp'].includes(t.toLowerCase())) || 'Cloud-based'}
Critical services: ${ctx.criticalServices?.join(', ') || 'Core application, authentication, data storage'}
RTO: ${ctx.rto || '4 hours'}
RPO: ${ctx.rpo || '1 hour'}
Backup: ${ctx.backup || 'Daily automated backups'}
Team size: ${ctx.size}

Write a complete BCP/DR Plan covering:
1. Business impact analysis (based on their actual services)
2. Recovery objectives (RTO/RPO per service)
3. Recovery procedures for each critical service (specific to their cloud provider)
4. Activation criteria and escalation
5. Communication plan (staff, customers, regulators)
6. Test schedule and success criteria
7. Plan maintenance procedure`
}

export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  // SECURITY FIX: orgId must come from the verified session, never the client-supplied
  // body -- previously any authenticated user could pass an arbitrary orgId and generate
  // documents using another org's GRC context/data.
  const { frameworkId, generationType, additionalContext } = await req.json()
  const orgId = claims.orgId

  if (!orgId || !generationType)
    return NextResponse.json({ error: 'orgId and generationType required' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'write', 'document', frameworkId || undefined)
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  // Load org context
  const orgs  = await getIdentityCollection('orgs')
  const org   = await orgs.findOne({ _id: orgId as any })
  if (!org) return NextResponse.json({ error: 'Organisation not found' }, { status: 404 })

  // Load org GRC context
  const ctxCol = await getUserCollection(await getOrgRegion(orgId), 'org_context')
  const grcCtx = await ctxCol.findOne({ orgId }) || {}

  // Build full context for AI
  const context = {
    orgName:       org.name,
    industry:      grcCtx.industry || 'Technology',
    size:          grcCtx.size     || 'Unknown',
    technology:    grcCtx.technology || [],
    dataTypes:     grcCtx.dataTypes  || [],
    customerTypes: grcCtx.customerTypes || [],
    geography:     grcCtx.geography || 'Global',
    regulations:   grcCtx.regulations || [],
    certifications:grcCtx.certifications || [],
    remoteWork:    grcCtx.remoteWork ?? true,
    ownOffices:    grcCtx.ownOffices ?? false,
    ownDevelopment:grcCtx.ownDevelopment ?? true,
    framework:     frameworkId,
    ...additionalContext,
  }

  const promptFn = GENERATION_PROMPTS[generationType as GenerationType]
  if (!promptFn)
    return NextResponse.json({ error: `Unknown generation type: ${generationType}` }, { status: 400 })

  const prompt = promptFn(context)

  // Call Claude API
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      model:      'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system:     'You are a senior information security consultant with deep expertise in compliance frameworks including SOC 2, ISO 27001, HIPAA, FedRAMP, GDPR, NIS2, PCI DSS, and Cyber Essentials. You write compliance documentation that is specific, actionable, and directly useful to auditors and security teams. You never produce generic boilerplate. Every document you write reflects the specific organisation\'s context, technology, and obligations.',
      messages:   [{ role: 'user', content: prompt }]
    })
  })

  if (!response.ok) {
    const err = await response.text()
    console.error('Claude API error:', err.substring(0, 200))
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }

  const data    = await response.json()
  const content = data.content?.[0]?.text || ''

  // Log AI usage for admin dashboard
  try {
    const { getIdentityCollection } = await import('@prvis/db')
    const logCol = await getIdentityCollection('ai_usage_log')
    const tokensUsed = Math.ceil(content.length / 4) // rough estimate
    await logCol.insertOne({
      userId:     claims.sub,
      userEmail:  claims.email || '',
      orgId,
      orgName:    org?.name || '',
      generationType,
      tokensUsed,
      createdAt:  new Date().toISOString(),
    })
  } catch {}

  return NextResponse.json({
    ok:           true,
    content,
    generationType,
    contextUsed:  { orgName: context.orgName, industry: context.industry, technology: context.technology },
  })
}
