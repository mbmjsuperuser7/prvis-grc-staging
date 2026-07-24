export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { getUserCollection } from '@prvis/db'
import { getOrgRegion } from '@/lib/org-region'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const claims = await getSessionClaims(req)
  if (!claims) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  const orgId  = claims.activeOrgId || claims.organization?.id
  const region = await getOrgRegion(orgId)  // FIXED: was the logged-in user's own region
  const col    = await getUserCollection(region, 'questionnaires')
  const q      = await col.findOne({ _id: params.id, orgId })
  if (!q) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const RISK_COLORS: Record<string,string> = {
    Low:'#16a34a',Medium:'#d97706',High:'#ea580c',Critical:'#dc2626',Extreme:'#7c3aed'
  }
  const ratingColor = RISK_COLORS[q.riskScore?.rating||'Medium']||'#d97706'

  const responsesHtml = q.vendorResponses
    ? Object.entries(q.vendorResponses).map(([qId,answer],i) => `
      <div style="margin-bottom:16px;padding:12px 14px;border:1px solid #e5e7eb;border-radius:6px;">
        <div style="font-size:11px;font-weight:600;color:#6b7280;margin-bottom:4px;">Q${i+1}</div>
        <div style="font-weight:500;color:#111827;margin-bottom:6px;font-size:13px;">${String(qId)}</div>
        <div style="color:#374151;font-size:14px;line-height:1.6;">${String(answer)||'<em style="color:#9ca3af">No response</em>'}</div>
      </div>`).join('')
    : '<p style="color:#6b7280">No responses yet.</p>'

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<title>Vendor Assessment — ${q.vendorName}</title>
<style>body{font-family:'Segoe UI',Arial,sans-serif;max-width:860px;margin:0 auto;padding:40px 32px;color:#111827}
.logo{font-size:18px;font-weight:800;color:#0ea5e9;margin-bottom:16px}
h1{font-size:22px;margin:0 0 6px}
.meta{font-size:13px;color:#6b7280;margin-bottom:24px}
.section{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#374151;margin:28px 0 10px;border-bottom:1px solid #e5e7eb;padding-bottom:6px}
.score-box{background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:18px;display:flex;align-items:center;gap:20px;margin-bottom:20px}
.analysis{white-space:pre-wrap;font-size:14px;line-height:1.8;color:#374151;background:#f0f9ff;padding:16px;border-radius:6px;border-left:4px solid #0ea5e9}
.footer{margin-top:40px;padding-top:12px;border-top:1px solid #e5e7eb;font-size:11px;color:#9ca3af;display:flex;justify-content:space-between}
</style></head><body>
<div style="border-bottom:3px solid #0ea5e9;padding-bottom:18px;margin-bottom:28px">
<div class="logo">PRVIS</div>
<h1>Vendor Security Assessment Report</h1>
<div class="meta">
<strong>Vendor:</strong> ${q.vendorName} &nbsp;|&nbsp;
<strong>Type:</strong> ${q.vendorType||'—'} &nbsp;|&nbsp;
<strong>Risk level:</strong> ${q.riskLevel} &nbsp;|&nbsp;
<strong>Submitted:</strong> ${q.submittedAt?new Date(q.submittedAt).toLocaleDateString('en-GB'):'Pending'} &nbsp;|&nbsp;
<strong>Status:</strong> ${(q.status||'').toUpperCase()}
</div></div>
${q.riskScore?`<div class="score-box">
<div style="font-size:44px;font-weight:800;color:${ratingColor}">${q.riskScore.score}</div>
<div><div style="font-size:18px;font-weight:700;color:${ratingColor}">${q.riskScore.rating}</div>
<div style="font-size:13px;color:#6b7280;margin-top:2px">Methodology: ${q.riskScore.methodology||'default'}</div>
</div></div>`:''}
${q.aiAnalysis?`<div class="section">AI Security Analysis</div><div class="analysis">${q.aiAnalysis}</div>`:''}
${q.reviewNote?`<div class="section">Reviewer Notes</div><div style="padding:12px;background:#fffbeb;border:1px solid #fde68a;border-radius:6px;font-size:14px">${q.reviewNote}</div>`:''}
<div class="section">Vendor Responses (${Object.keys(q.vendorResponses||{}).length})</div>
${responsesHtml}
<div class="footer"><span>Prvis GRC · prvis.com</span><span>${new Date().toLocaleDateString('en-GB')}</span></div>
</body></html>`

  return new NextResponse(html, {
    headers: {
      'Content-Type':'text/html; charset=utf-8',
      'Content-Disposition':`attachment; filename="vendor-${q.vendorName.replace(/\s+/g,'-').toLowerCase()}.html"`,
    }
  })
}
