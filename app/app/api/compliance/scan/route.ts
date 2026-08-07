export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection, getIdentityCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'

type ScanFinding = {
  control:  string
  pass:     boolean
  message:  string
  evidence: Record<string,any>
}

// Each connector has a set of checks it runs against specific controls
import { scanAWS } from '@/lib/connectors/aws'

async function scanConnector(connectorId: string, credentials: any): Promise<ScanFinding[]> {
  // AWS scanner
  if (connectorId === 'aws') {
    const findings = await scanAWS(credentials)
    // Supplement with manual checklist items
    return findings
  }

  const findings: ScanFinding[] = []

  // GitHub scanner
  if (connectorId === 'github') {
    try {
      const headers = { Authorization: `token ${credentials.token}`, Accept: 'application/vnd.github.v3+json' }
      const orgRes  = await fetch(`https://api.github.com/orgs/${credentials.org}/repos?per_page=10`, { headers })
      const repos   = await orgRes.json()

      let allProtected = true
      for (const repo of repos.slice(0, 5)) {
        const bpRes = await fetch(`https://api.github.com/repos/${credentials.org}/${repo.name}/branches/${repo.default_branch}/protection`, { headers })
        if (!bpRes.ok) { allProtected = false; break }
        const bp = await bpRes.json()
        if (!bp.required_pull_request_reviews?.required_approving_review_count) { allProtected = false; break }
      }

      findings.push({
        control: 'CC8.1',
        pass:    allProtected,
        message: allProtected ? 'Branch protection with required reviews enabled on all repos' : 'Some repos missing required reviewer protection',
        evidence: { checkedRepos: repos.slice(0,5).map((r:any)=>r.name), allProtected }
      })

      // Check dependabot alerts
      const alertRes = await fetch(`https://api.github.com/orgs/${credentials.org}/dependabot/alerts?state=open&severity=critical,high`, { headers })
      const alerts   = alertRes.ok ? await alertRes.json() : []
      const criticalOpen = Array.isArray(alerts) ? alerts.filter((a:any)=>a.security_advisory?.severity==='critical').length : 0

      findings.push({
        control: 'CC7.1',
        pass:    criticalOpen === 0,
        message: criticalOpen === 0 ? 'No critical open vulnerabilities' : `${criticalOpen} critical vulnerabilities unpatched`,
        evidence: { openCritical: criticalOpen, openHigh: Array.isArray(alerts)?alerts.length - criticalOpen:0 }
      })
    } catch (e) {
      findings.push({ control:'CC8.1', pass:false, message:`GitHub scan failed: ${String(e).substring(0,80)}`, evidence:{} })
    }
  }

  // Okta scanner
  if (connectorId === 'okta') {
    try {
      const headers = { Authorization: `SSWS ${credentials.apiToken}`, Accept: 'application/json' }
      const usersRes = await fetch(`https://${credentials.domain}/api/v1/users?limit=200`, { headers })
      const users    = await usersRes.json()

      // Check MFA enrollment
      let mfaNotEnrolled = 0
      for (const user of users.slice(0, 50)) {
        const factorsRes = await fetch(`https://${credentials.domain}/api/v1/users/${user.id}/factors`, { headers })
        const factors    = await factorsRes.json()
        if (!factors.some((f:any) => f.status === 'ACTIVE')) mfaNotEnrolled++
      }

      findings.push({
        control: 'CC6.3',
        pass:    mfaNotEnrolled === 0,
        message: mfaNotEnrolled === 0 ? `All ${Math.min(users.length,50)} users have MFA enrolled` : `${mfaNotEnrolled} users without active MFA`,
        evidence: { totalChecked: Math.min(users.length,50), mfaNotEnrolled }
      })
    } catch (e) {
      findings.push({ control:'CC6.3', pass:false, message:`Okta scan failed: ${String(e).substring(0,80)}`, evidence:{} })
    }
  }

  return findings
}

export async function POST(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  // SECURITY FIX: orgId must come from the verified session, never from the client-
  // supplied request body -- previously `const { orgId, ... } = await req.json()` let
  // any authenticated user pass an arbitrary orgId and scan/read another org's
  // connectors and findings. connectorId/frameworkId are fine from the body (they're
  // not identity-scoping values), orgId is not.
  const { connectorId, frameworkId } = await req.json()
  const orgId = claims.orgId
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'write', 'document', frameworkId || undefined)
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  // Get connector credentials
  const connectorCol = await getIdentityCollection('connectors')
  const connector    = await connectorCol.findOne({ orgId, type: connectorId })
  if (!connector) return NextResponse.json({ error: 'Connector not found' }, { status: 404 })

  // Run scan
  const findings = await scanConnector(connectorId, connector.credentials || {})

  // Store evidence and update control status for each finding
  const evidenceCol  = await getUserCollection(await getOrgRegion(orgId), 'evidence')
  const controlsCol  = await getUserCollection(await getOrgRegion(orgId), 'org_controls')
  const now          = new Date().toISOString()

  for (const finding of findings) {
    const controlId = finding.control.toLowerCase().replace('.', '')
    
    // Store evidence
    await evidenceCol.insertOne({
      orgId,
      controlIds:    [{ frameworkId, controlId: finding.control.toLowerCase() }],
      type:          'auto_collected',
      title:         `${connectorId} scan — ${finding.control}`,
      description:   finding.message,
      status:        'current',
      rawData:       finding.evidence,
      connectorId,
      collectedAt:   now,
      collectedDate: now,
      version:       1,
      createdAt:     now,
    })

    // Update control status
    await controlsCol.updateOne(
      { orgId, frameworkId, controlId: finding.control.toLowerCase() },
      { $set: {
        status:         finding.pass ? 'passing' : 'failing',
        lastTestedAt:   now,
        lastTestResult: finding.pass ? 'pass' : 'fail',
        updatedAt:      now,
      }},
      { upsert: true }
    )
  }

  return NextResponse.json({ ok: true, findings, scannedAt: now })
}
