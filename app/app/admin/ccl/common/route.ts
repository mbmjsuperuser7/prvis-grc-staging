import type { NextRequest } from 'next/server'
import { serveApprovedCatalogue } from '@/lib/ccl/serve-approved'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const response = await serveApprovedCatalogue(request, 'iso-27001')
  if (response.status !== 200) return response
  if (request.nextUrl.searchParams.has('download')) return new Response('No common-control workbook is published yet.', { status: 404 })
  let html = await response.text()
  const ui = html.match(/;\(\(\)=>\{[\s\S]*?\}\)\(\);\s*<\/script>/)?.[0]?.replace(/<\/script>$/, '') || ''
  html = html.replace(/<main[\s\S]*?<\/main>/, `<main><div class="heading"><div><h1>Common tasks and controls</h1><p>Control Library</p></div></div><section class="common-intro"><h2>Cross-framework consolidation is pending</h2><p>The ISO27001 and GDPR catalogues are available below. Common tasks and controls and shared tasks will be reviewed once the frameworks are complete.</p><p>No common-control equivalence has been approved yet.</p><p><a href="/admin/ccl/iso-27001">Open ISO27001 CCL</a></p><p><a href="/admin/ccl/gdpr">Open GDPR CCL</a></p></section></main>`)
  html = html.replace(/<aside class="context-rail"[\s\S]*?<\/aside>/, '')
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>Common tasks and controls — PRVIS</title>')
  html = html.replace('href="#tab:tasks" aria-current="page"', 'href="/admin/ccl/iso-27001"')
  html = html.replace(/<script>[\s\S]*?<\/script>/, `<script>
    const theme = light => {document.body.classList.toggle('light',light);document.getElementById('theme').setAttribute('aria-pressed',String(!light));document.getElementById('lightTheme').setAttribute('aria-pressed',String(light));try{localStorage.setItem('prvis-catalogue-theme',light?'light':'dark')}catch{}};
    document.getElementById('theme').onclick=()=>theme(false);
    document.getElementById('lightTheme').onclick=()=>theme(true);
    try{theme(localStorage.getItem('prvis-catalogue-theme')==='light')}catch{}
    ${ui}
  </script>`)
  return new Response(html, { headers: response.headers })
}
