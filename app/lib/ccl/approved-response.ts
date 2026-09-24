import { createHash } from 'node:crypto'
const { applyShell } = require('@/lib/admin/shell.cjs')

export type ApprovedFramework = 'iso-27001' | 'gdpr' | 'soc2' | 'common'
export type ApprovedDocument = { html: string; workbookName: string; sourceCommit: string }
export type CatalogueIdentity = { sub: string; iss?: string; name?: string; preferred_username?: string }

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
export const privateHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  'Vary': 'Cookie',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'same-origin',
}

/** Full documents preserve the reviewed UI without inheriting unrelated app CSS. */
export function catalogueResponse(document: ApprovedDocument, framework: ApprovedFramework, identity: CatalogueIdentity, workbook = false): Response {
  if (workbook) {
    const match = document.html.match(/const WORKBOOK=("[A-Za-z0-9+/=]+");/)
    if (!match) throw new Error('Approved catalogue workbook is missing')
    return new Response(new Uint8Array(Buffer.from(JSON.parse(match[1]), 'base64')), {
      headers: { ...privateHeaders, 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': `attachment; filename="${document.workbookName}"` },
    })
  }
  // Staff preview records must not carry across identities sharing a browser.
  const identityKey = createHash('sha256').update(`${identity.iss || ''}|${identity.sub}`).digest('hex')
  const store = `prvis-ccl-preview:${framework}:${identityKey}`
  let html = document.html
    .replace('<a href="/admin/ccf/catalog"', '<a href="/admin/engagement-templates">Engagement templates</a><a href="/admin/risk-management">Risk Management</a><a href="/connectors">Connectors</a><a href="/admin/ccf/catalog"')
    .replace(/const STORE='prvis-(?:gdpr-)?task-workspace-v1'|const STORE='prvis-(?:gdpr|soc2)-workspace-v1'/, `const STORE=${JSON.stringify(store)}`)
    .replace('<strong>Local workspace</strong>', `<strong>${escapeHtml(identity.name || identity.preferred_username || 'PRVIS administrator')}</strong>`)
    .replace('Programme team assigned in tasks', 'Staff catalogue preview')
  html = applyShell(html, 'ccl-' + framework)
  if (framework === 'soc2' || framework === 'iso-27001' || framework === 'gdpr' || framework === 'common') {
    const match = html.match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)
    if (!match) throw new Error('Catalogue metadata missing')
    const source = JSON.parse(match[1])
    const publicData = { metadata: { tscSource: source.metadata.tscSource, dcSource: source.metadata.dcSource }, types: [...new Set(source.tasks.map((t: any) => t.type))] }
    html = html.replace(/const CATALOGUE=[\s\S]*?;\s*const WORKBOOK="[A-Za-z0-9+/=]+";/, `const CATALOGUE=${JSON.stringify(publicData).replace(/</g, '\\u003c')};`)
    const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1]
    if (!script) throw new Error('Editor script missing')
    const hash = createHash('sha256').update(script).digest('base64')
    return new Response(html, { headers: { ...privateHeaders, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': `default-src 'self'; script-src 'sha256-${hash}'; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'` } })
  }
  return new Response(html, { headers: { ...privateHeaders, 'Content-Type': 'text/html; charset=utf-8' } })
}





