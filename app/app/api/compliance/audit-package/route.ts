export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection, getIdentityCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'
import { requireAccess } from '@prvis/pbac'

export async function GET(req: NextRequest) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const { searchParams } = req.nextUrl
  const frameworkId = searchParams.get('frameworkId') || 'soc2'
  // SECURITY FIX: was `searchParams.get('orgId') || claims.activeOrgId || ...` -- let any
  // authenticated user read another org's audit package by supplying its orgId in the query.
  const orgId       = claims.activeOrgId || claims.organization?.id
  if (!orgId) return NextResponse.json({ error: 'No org context' }, { status: 400 })

  const gate = await requireAccess(claims, 'grc', 'read', 'document', frameworkId)
  if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })

  const region      = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region

  // Load org info
  const orgCol  = await getIdentityCollection('orgs')
  const org     = await orgCol.findOne({ _id: orgId as any })

  // Load controls
  const ctrlCol  = await getUserCollection(region, 'org_controls')
  const controls = await ctrlCol.find({ orgId, frameworkId }).toArray()

  // Load evidence
  const evCol    = await getUserCollection(region, 'evidence')
  const evidence = await evCol.find({ orgId, status:'current' }).toArray()
  const evMap    = new Map(evidence.map((e:any) => [e._id?.toString(), e]))

  // Load documents (policies)
  const docCol   = await getUserCollection(region, 'documents')
  const policies = await docCol.find({ orgId, type: { $in: ['policy','generated'] } }).sort({ createdAt:-1 }).limit(50).toArray()

  // Load org GRC context
  const ctxCol = await getUserCollection(region, 'org_context')
  const context = await ctxCol.findOne({ orgId }) || {}

  // Calculate stats
  const total    = controls.length
  const passing  = controls.filter((c:any) => c.status === 'passing').length
  const failing  = controls.filter((c:any) => c.status === 'failing').length
  const na       = controls.filter((c:any) => c.status === 'not_applicable').length
  const readiness = total - na > 0 ? Math.round((passing / (total - na)) * 100) : 0

  const now = new Date()

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${frameworkId.toUpperCase()} Audit Package — ${org?.name || orgId}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Segoe UI',Arial,sans-serif; color:#111827; line-height:1.6; }
  .cover { background:#0f172a; color:#f1f5f9; min-height:100vh; display:flex; flex-direction:column; justify-content:center; padding:80px; }
  .cover-logo { font-size:24px; font-weight:800; color:#38bdf8; letter-spacing:.05em; margin-bottom:48px; }
  .cover h1 { font-size:36px; font-weight:700; margin-bottom:12px; }
  .cover .sub { font-size:18px; color:#94a3b8; margin-bottom:48px; }
  .cover .meta { display:flex; gap:48px; }
  .cover .meta-item label { font-size:11px; font-weight:600; color:#64748b; text-transform:uppercase; letter-spacing:.08em; display:block; margin-bottom:4px; }
  .cover .meta-item value { font-size:16px; color:#f1f5f9; }
  .page { max-width:900px; margin:0 auto; padding:48px 40px; }
  h2 { font-size:20px; font-weight:700; color:#111827; margin:40px 0 16px; padding-bottom:8px; border-bottom:2px solid #e5e7eb; }
  h3 { font-size:15px; font-weight:600; color:#374151; margin:24px 0 8px; }
  .stats-grid { display:grid; grid-template-columns:repeat(5,1fr); gap:12px; margin:20px 0 32px; }
  .stat { background:#f9fafb; border:1px solid #e5e7eb; border-radius:8px; padding:16px; text-align:center; }
  .stat-num { font-size:32px; font-weight:800; }
  .stat-label { font-size:11px; color:#6b7280; margin-top:4px; font-weight:600; text-transform:uppercase; }
  .progress-bar { height:12px; background:#e5e7eb; border-radius:6px; overflow:hidden; margin:8px 0 24px; }
  .progress-fill { height:100%; background:${readiness >= 80 ? '#16a34a' : readiness >= 60 ? '#d97706' : '#dc2626'}; border-radius:6px; width:${readiness}%; }
  table { width:100%; border-collapse:collapse; font-size:13px; margin-bottom:24px; }
  th { background:#f3f4f6; padding:8px 12px; text-align:left; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.06em; color:#374151; border:1px solid #e5e7eb; }
  td { padding:8px 12px; border:1px solid #e5e7eb; vertical-align:top; }
  .badge { display:inline-block; padding:2px 8px; border-radius:99px; font-size:11px; font-weight:700; }
  .badge-pass { background:#dcfce7; color:#15803d; }
  .badge-fail { background:#fee2e2; color:#b91c1c; }
  .badge-na   { background:#f3f4f6; color:#6b7280; }
  .badge-prog { background:#fef9c3; color:#854d0e; }
  .badge-ns   { background:#f3f4f6; color:#9ca3af; }
  .evidence-item { background:#f9fafb; border:1px solid #e5e7eb; border-radius:6px; padding:10px 14px; margin-bottom:8px; font-size:12px; }
  .policy-item { display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #f3f4f6; font-size:13px; }
  .footer { text-align:center; padding:24px; font-size:11px; color:#9ca3af; border-top:1px solid #e5e7eb; margin-top:48px; }
  @media print { .cover { min-height:auto; page-break-after:always; } }
</style>
</head>
<body>

<!-- COVER PAGE -->
<div class="cover">
  <div class="cover-logo">PRVIS</div>
  <h1>${frameworkId.toUpperCase()} Audit Readiness Package</h1>
  <div class="sub">${org?.name || orgId}</div>
  <div class="meta">
    <div class="meta-item">
      <label>Organisation</label>
      <value>${org?.name || orgId}</value>
    </div>
    <div class="meta-item">
      <label>Framework</label>
      <value>${frameworkId.toUpperCase()}</value>
    </div>
    <div class="meta-item">
      <label>Generated</label>
      <value>${now.toLocaleDateString('en-GB')}</value>
    </div>
    <div class="meta-item">
      <label>Readiness</label>
      <value style="color:${readiness>=80?'#86efac':readiness>=60?'#fde68a':'#f87171'}">${readiness}%</value>
    </div>
    <div class="meta-item">
      <label>Data region</label>
      <value>${(org?.region || region).toUpperCase()}</value>
    </div>
  </div>
</div>

<!-- SECTION 1: EXECUTIVE SUMMARY -->
<div class="page">
  <h2>1. Executive Summary</h2>
  <p>This package contains the complete audit evidence for ${org?.name || orgId}'s ${frameworkId.toUpperCase()} certification readiness as of ${now.toLocaleDateString('en-GB')}. All evidence was collected automatically via Prvis GRC platform connectors or generated and approved by the organisation's security team.</p>

  <div class="stats-grid">
    <div class="stat">
      <div class="stat-num" style="color:#111827">${total}</div>
      <div class="stat-label">Total controls</div>
    </div>
    <div class="stat">
      <div class="stat-num" style="color:#16a34a">${passing}</div>
      <div class="stat-label">Passing</div>
    </div>
    <div class="stat">
      <div class="stat-num" style="color:#dc2626">${failing}</div>
      <div class="stat-label">Failing</div>
    </div>
    <div class="stat">
      <div class="stat-num" style="color:#9ca3af">${na}</div>
      <div class="stat-label">Not applicable</div>
    </div>
    <div class="stat">
      <div class="stat-num" style="color:${readiness>=80?'#16a34a':readiness>=60?'#d97706':'#dc2626'}">${readiness}%</div>
      <div class="stat-label">Readiness</div>
    </div>
  </div>
  <div class="progress-bar"><div class="progress-fill"></div></div>

  ${failing > 0 ? `<p style="color:#dc2626;font-weight:600">⚠ ${failing} control(s) are currently failing. See Section 3 for details. These must be remediated before certification.</p>` : `<p style="color:#16a34a;font-weight:600">✓ All applicable controls are passing. The organisation is ready for auditor assessment.</p>`}
</div>

<!-- SECTION 2: ORGANISATION CONTEXT -->
<div class="page">
  <h2>2. Organisation Context</h2>
  <table>
    <tbody>
      ${[
        ['Organisation name', org?.name || orgId],
        ['Industry', context.industry || '—'],
        ['Company size', context.size || '—'],
        ['Geography', Array.isArray(context.geography) ? context.geography.join(', ') : context.geography || '—'],
        ['Technology stack', Array.isArray(context.technology) ? context.technology.join(', ') : '—'],
        ['Data types processed', Array.isArray(context.dataTypes) ? context.dataTypes.join(', ') : '—'],
        ['Customer types', Array.isArray(context.customerTypes) ? context.customerTypes.join(', ') : '—'],
        ['Target certifications', Array.isArray(context.targetCertifications) ? context.targetCertifications.join(', ') : frameworkId],
        ['Audit timeline', context.auditTimeline || '—'],
        ['RTO', context.rto || '—'],
        ['RPO', context.rpo || '—'],
        ['Data region', (org?.region || region).toUpperCase()],
      ].map(([k,v]) => `<tr><td style="font-weight:600;width:220px">${k}</td><td>${v}</td></tr>`).join('')}
    </tbody>
  </table>
</div>

<!-- SECTION 3: CONTROL STATUS -->
<div class="page">
  <h2>3. Control Status</h2>
  <table>
    <thead>
      <tr><th>Control ID</th><th>Control name</th><th>Status</th><th>Owner</th><th>Last tested</th><th>Evidence items</th></tr>
    </thead>
    <tbody>
      ${controls.map((c:any) => {
        const statusClass = c.status==='passing'?'pass':c.status==='failing'?'fail':c.status==='not_applicable'?'na':c.status==='in_progress'?'prog':'ns'
        const statusLabel = c.status==='not_started'?'Not started':(c.status||'Unknown').replace(/_/g,' ')
        const evCount = c.evidenceIds?.length || 0
        return `<tr>
          <td style="font-family:monospace;font-weight:700">${c.controlId?.toUpperCase()}</td>
          <td>${c.name || c.controlId}</td>
          <td><span class="badge badge-${statusClass}">${statusLabel}</span></td>
          <td style="color:#6b7280">${c.ownerName || '—'}</td>
          <td style="color:#6b7280">${c.lastTestedAt ? new Date(c.lastTestedAt).toLocaleDateString('en-GB') : '—'}</td>
          <td style="text-align:center">${evCount}</td>
        </tr>`
      }).join('')}
    </tbody>
  </table>
</div>

<!-- SECTION 4: EVIDENCE REGISTER -->
<div class="page">
  <h2>4. Evidence Register</h2>
  <p style="color:#6b7280;margin-bottom:20px">All evidence items collected automatically via connectors or approved by the organisation's security team.</p>
  <table>
    <thead>
      <tr><th>Title</th><th>Type</th><th>Controls</th><th>Collected</th><th>Expires</th><th>Status</th></tr>
    </thead>
    <tbody>
      ${evidence.slice(0,100).map((e:any) => {
        const controls = (e.controlIds||[]).map((c:any) => c.controlId?.toUpperCase()).join(', ')
        return `<tr>
          <td>${e.title}</td>
          <td style="color:#6b7280">${e.type?.replace(/_/g,' ')}</td>
          <td style="font-family:monospace;font-size:11px;color:#6b7280">${controls}</td>
          <td style="color:#6b7280">${e.collectedDate ? new Date(e.collectedDate).toLocaleDateString('en-GB') : '—'}</td>
          <td style="color:${e.expiresAt && new Date(e.expiresAt) < new Date() ? '#dc2626' : '#6b7280'}">${e.expiresAt ? new Date(e.expiresAt).toLocaleDateString('en-GB') : 'No expiry'}</td>
          <td><span class="badge ${e.status==='current'?'badge-pass':'badge-na'}">${e.status}</span></td>
        </tr>`
      }).join('')}
    </tbody>
  </table>
</div>

<!-- SECTION 5: POLICIES -->
<div class="page">
  <h2>5. Policies and Procedures</h2>
  ${policies.length === 0 
    ? '<p style="color:#6b7280">No policies have been published yet. Generate and approve policies via the Compliance → Generate artefacts page.</p>'
    : policies.map((p:any) => `
    <div class="policy-item">
      <span style="font-weight:500">${p.templateTitle || p.title || 'Document'}</span>
      <span style="color:#6b7280;font-size:12px">v${p.version||1} · Approved ${p.approvedAt ? new Date(p.approvedAt).toLocaleDateString('en-GB') : p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-GB') : '—'}</span>
    </div>`).join('')}
</div>

<div class="footer">
  Generated by Prvis GRC Platform · ${now.toISOString()} · prvis.com
</div>

</body>
</html>`

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="${frameworkId}-audit-package-${now.toISOString().substring(0,10)}.html"`,
    }
  })
}
