import type { NextRequest } from 'next/server'
import { claimsFromCookie } from '@/lib/session'
import { requireStaffAccess } from '@prvis/pbac'
import { getSystemCollection } from '@prvis/db'
import { privateHeaders } from '@/lib/ccl/approved-response'
import catalogue from '@/lib/ccl/approved/soc2.json'
const { seed, apply } = require('@/lib/ccl/soc2/model.cjs')
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const id = 'soc2-staff-catalogue-v2'
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: privateHeaders })
async function auth(req: NextRequest) {
  const claims = await claimsFromCookie(req.cookies.get(process.env.SESSION_COOKIE_NAME || 'prvis_session')?.value)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok || typeof claims?.sub !== 'string' || !claims.sub) {
    const status = gate.ok ? 403 : gate.status
    return { error: reply({ error: status === 401 ? 'Your session expired or could not be verified. Sign in again to edit.' : 'Your account does not have permission to edit this catalogue. Global administrator access required.', code: status === 401 ? 'SESSION_REQUIRED' : 'EDIT_FORBIDDEN', permissions: { canEdit: false } }, status) }
  }
  return { actor: { subject: claims.sub, issuer: claims.iss || '', name: claims.name || claims.preferred_username || claims.sub } }
}
async function current() {
  // This is the PRVIS staff master catalogue, never a customer organisation workspace.
  const col: any = await getSystemCollection('ccl_soc2_workspaces')
  let doc = await col.findOne({ _id: id })
  if (!doc) {
    const match = catalogue.html.match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)
    if (!match) throw new Error('Catalogue unavailable')
    const workspace = seed(JSON.parse(match[1]))
    try { await col.insertOne({ _id: id, ...workspace }) } catch (e: any) { if (e.code !== 11000) throw e }
    doc = await col.findOne({ _id: id })
  }
  const { _id, ...workspace } = doc
  return { col, workspace }
}
export async function GET(req: NextRequest) {
  const access = await auth(req); if (access.error) return access.error
  try { const { workspace } = await current(); return reply({ workspace, actor: access.actor, permissions: { canEdit: true } }) }
  catch { return reply({ error: 'Shared catalogue could not be loaded. Retry when the database is available.' }, 503) }
}
export async function POST(req: NextRequest) {
  const access = await auth(req); if (access.error) return access.error
  const origin = req.headers.get('origin')
  const allowed = new URL(process.env.APP_PUBLIC_URL || 'https://grc.prvis.com').origin
  if (origin !== allowed || req.headers.get('x-prvis-ccl') !== 'soc2-editor' || !req.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'Same-origin JSON request required.' }, 403)
  let body: any
  try {
    const reader = req.body?.getReader(); if (!reader) return reply({ error: 'Request body required.' }, 400)
    let size = 0; const chunks: Uint8Array[] = []
    while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > 4 * 1024 * 1024) { await reader.cancel(); return reply({ error: 'Request exceeds 4 MiB.' }, 413) }; chunks.push(value) }
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch { return reply({ error: 'Invalid JSON.' }, 400) }
  try {
    const { col, workspace } = await current()
    if (body?.revision !== workspace.revision) return reply({ error: 'Another administrator saved changes. Reload before retrying; your edit was not saved.' }, 409)
    let next
    try { next = apply(workspace, body, access.actor) } catch (e: any) { return reply({ error: e.message || 'Invalid change.' }, 400) }
    const result = await col.replaceOne({ _id: id, revision: workspace.revision }, { _id: id, ...next })
    if (result.matchedCount !== 1) return reply({ error: 'Another administrator saved changes. Reload before retrying; your edit was not saved.' }, 409)
    return reply({ workspace: next, actor: access.actor, permissions: { canEdit: true } })
  } catch { return reply({ error: 'Save failed. The server could not confirm the change. Reload before retrying.' }, 503) }
}
