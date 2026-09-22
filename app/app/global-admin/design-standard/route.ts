import type { NextRequest } from 'next/server'
import { claimsFromCookie } from '@/lib/session'
import { requireStaffAccess } from '@prvis/pbac'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store, max-age=0',
  'Vary': 'Cookie',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Security-Policy': "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
}

export async function GET(request: NextRequest) {
  const claims = await claimsFromCookie(request.cookies.get(process.env.SESSION_COOKIE_NAME || 'prvis_session')?.value)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok) {
    if (gate.status === 401) {
      const login = new URL('/login', process.env.LOGIN_URL || 'https://login.prvis.com')
      login.searchParams.set('callbackUrl', new URL('/global-admin/design-standard', process.env.APP_PUBLIC_URL || 'https://grc.prvis.com').toString())
      return new Response(null, { status: 303, headers: { ...headers, Location: login.toString() } })
    }
    return denied()
  }
  if (typeof claims?.sub !== 'string' || !claims.sub.trim()) return denied()
  // Import only after authorization; content is never a public or client asset.
  const pages = (await import('@/lib/design-standard/content.json')).default
  const key = request.nextUrl.searchParams.get('doc') || 'prvis-page-design-standard'
  if (!Object.prototype.hasOwnProperty.call(pages, key)) return new Response('Document not found', { status: 404, headers })
  const page = pages[key as keyof typeof pages]
  const toc = page.sections.map(section => `<a href="#${section.id}">${section.title}</a>`).join('')
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Design standard — PRVIS GRC</title><style>
:root{color-scheme:light dark;--bg:#f7f9fa;--panel:#fff;--line:#e0e5e9;--text:#18232c;--muted:#62717f;--accent:#007fa7}
@media(prefers-color-scheme:dark){:root{--bg:#090b0c;--panel:#0f1113;--line:#1c2023;--text:#e5ebee;--muted:#89939e;--accent:#22c4f5}}
*{box-sizing:border-box}html{scroll-padding-top:96px}body{margin:0;background:var(--bg);color:var(--text);font:13px/1.65 "Segoe UI",Arial,sans-serif}a{color:var(--accent)}a:focus-visible{outline:2px solid var(--accent);outline-offset:4px}header{height:76px;padding:0 28px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);background:var(--bg);position:sticky;top:0;z-index:2}header strong{font-size:18px}header span{color:var(--muted)}.layout{display:grid;grid-template-columns:244px minmax(0,1fr)}nav{padding:24px 18px;border-right:1px solid var(--line);position:sticky;top:76px;max-height:calc(100vh - 76px);overflow:auto;align-self:start}nav a{display:block;padding:6px 0;text-decoration:none}nav p,.context{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}main{padding:24px 36px;min-width:0;max-width:1250px}h1{font-size:24px;font-weight:500;line-height:1.35}h2{font-size:20px;font-weight:500;margin-top:36px;padding-top:16px;border-top:1px solid var(--line)}h3{font-size:15px}table{display:block;overflow-x:auto;border-collapse:collapse;background:var(--panel);border:1px solid var(--line);border-radius:9px;margin:18px 0}th,td{padding:12px 14px;text-align:left;border-bottom:1px solid var(--line);min-width:140px;vertical-align:top}th{font-size:11px}code{overflow-wrap:anywhere}pre{overflow:auto}blockquote{margin:16px 0;padding:8px 18px;border-left:3px solid var(--accent);background:var(--panel)}li{margin:5px 0}.skip{position:absolute;left:-9999px}.skip:focus{left:16px;top:8px;z-index:3;background:var(--panel);padding:8px}@media(max-width:750px){header{height:64px;padding:0 16px}.layout{display:block}nav{position:static;max-height:none;border-right:0;border-bottom:1px solid var(--line)}nav details:not([open]){display:block}main{padding:20px 16px}h1{font-size:23px}}@media print{header,nav,.skip{display:none}.layout{display:block}main{max-width:none}table{display:table;font-size:10px}}
</style></head><body><a class="skip" href="#content">Skip to document</a><header><strong>PRVIS GRC</strong><span>Global admin · Design reference</span></header><div class="layout"><nav aria-label="Design reference"><p>Global administration</p><a href="/global-admin/design-standard">Page design standard</a><a href="/global-admin/design-standard?doc=soc2-editor">SOC 2 implementation</a><a href="/global-admin/design-standard?doc=soc2-client-execution-inventory">Client execution inventory</a><a href="/global-admin/design-standard?doc=gdpr-editor">GDPR implementation and inventory</a><a href="/global-admin/design-standard?doc=common-controls">Common controls implementation</a><a href="/global-admin/design-standard?doc=candidate-common-tasks">Candidate matching and approval</a><a href="/admin/ccl/soc2">Open SOC 2 reference ↗</a><details open><summary>On this page</summary>${toc}</details></nav><main id="content"><p class="context">PRVIS GRC · Restricted reference</p>${page.html}</main></div></body></html>`, { headers })
}

function denied() {
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><title>Access denied — PRVIS GRC</title><main><h1>Global admin access required</h1><p>This GRC reference requires the global_admin role. PRVIS admin and tenant admin roles do not grant access.</p><a href="/dashboard">Return to GRC</a></main></html>', { status: 403, headers })
}
