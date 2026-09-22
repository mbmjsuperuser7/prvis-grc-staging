import { createHash } from 'node:crypto'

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
  const html = document.html
    .replace(/const STORE='prvis-(?:gdpr-)?task-workspace-v1'|const STORE='prvis-(?:gdpr|soc2)-workspace-v1'/, `const STORE=${JSON.stringify(store)}`)
    .replace('<strong>Local workspace</strong>', `<strong>${escapeHtml(identity.name || identity.preferred_username || 'PRVIS administrator')}</strong>`)
    .replace('Programme team assigned in tasks', 'Staff catalogue preview')
  return new Response(html, { headers: { ...privateHeaders, 'Content-Type': 'text/html; charset=utf-8' } })
}
