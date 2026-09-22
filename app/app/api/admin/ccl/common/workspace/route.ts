import { createHash } from 'node:crypto'
import type { NextRequest } from 'next/server'
import { claimsFromCookie } from '@/lib/session'
import { requireStaffAccess } from '@prvis/pbac'
import { getSystemCollection } from '@prvis/db'
import { privateHeaders } from '@/lib/ccl/approved-response'
const { currentSources, digest } = require('@/lib/ccl/common/sources.cjs')
const { query, options, preferences, csv } = require('@/lib/ccl/common/query.cjs')
const { command } = require('@/lib/ccl/common/commands.cjs')
const { seed, apply, upgrade } = require('@/lib/ccl/common/model.cjs')
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const id = 'common-staff-catalogue-v2'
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
  const col: any = await getSystemCollection('ccl_common_workspaces')
  let doc = await col.findOne({ _id: id })
  if (!doc) {
    const workspace = seed()
    delete workspace.sourceCatalogue
    try { await col.insertOne({ _id: id, ...workspace }) } catch (e: any) { if (e.code !== 11000) throw e }
    doc = await col.findOne({ _id: id })
  }
  const { _id, ...savedWorkspace } = doc
  let workspace = savedWorkspace
  workspace.sourceCatalogue = await currentSources(getSystemCollection)
  workspace.sourceRevision = digest(workspace.sourceCatalogue.map((s: any) => [s.key, s.signature]))
  if(workspace.candidateVersion!==1){
    workspace=upgrade(workspace)
    const migrated={...workspace};delete migrated.sourceCatalogue;delete migrated.sourceRevision
    const result=await col.replaceOne({_id:id,revision:savedWorkspace.revision},{_id:id,...migrated})
    if(result.matchedCount!==1)throw Error('Migration conflict; reload')
  }
  return { col, workspace }
}
async function prefs(actor: any) {
  const col: any = await getSystemCollection('ccl_common_preferences')
  const key = createHash('sha256').update(JSON.stringify([actor.issuer, actor.subject])).digest('hex')
  const doc = await col.findOne({ _id: key })
  return { col, key, revision: doc?.revision || 0, value: doc?.value || { tabs: {}, saved: [], theme: 'dark', readComments: [] } }
}
function response(workspace: any, actor: any, q: any = {}) {
  const projection = query(workspace, q)
  // Preview excludes private data before it leaves the server.
  const display = structuredClone(workspace)
  display.history = []; display.comments = []
  for (const r of display.requirements) r.mappedTasks = workspace.tasks.filter((t: any) => !t.deleted && (t.primary === r.id || t.supporting.some((m: any) => m.ref === r.id))).map((t: any) => ({ number: t.number, task: t.task, relationship: t.primary === r.id ? 'Primary' : 'Supporting' }))
  if (q.preview === true) {
    display.candidates=[]
    display.tasks=display.tasks.filter((t: any)=>!t.superseded)
    display.columns = display.columns.filter((c: any) => c.auditor)
    const ids = new Set(display.columns.map((c: any) => c.id))
    for (const row of [...display.tasks, ...display.requirements]) row.custom = Object.fromEntries(Object.entries(row.custom).filter(([k]) => ids.has(k)))
    for (const row of projection.rows) row.data.custom = Object.fromEntries(Object.entries(row.data.custom || {}).filter(([k]) => ids.has(k)))
  }
  return { workspace: display, actor, projection, permissions: { canEdit: q.preview !== true } }
}
export async function GET(req: NextRequest) {
  const access = await auth(req); if (access.error) return access.error
  try { const { workspace } = await current(); const p = await prefs(access.actor); return reply({ ...response(workspace, access.actor, { tab: 'tasks', settings: p.value.tabs.tasks }), preferences: p.value, preferenceRevision: p.revision }) }
  catch { return reply({ error: 'Shared catalogue could not be loaded. Retry when the database is available.' }, 503) }
}
export async function POST(req: NextRequest) {
  const access = await auth(req); if (access.error) return access.error
  const origin = req.headers.get('origin')
  const allowed = new URL(process.env.APP_PUBLIC_URL || 'https://grc.prvis.com').origin
  if (origin !== allowed || req.headers.get('x-prvis-ccl') !== 'common-editor' || !req.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'Same-origin JSON request required.' }, 403)
  let body: any
  try {
    const reader = req.body?.getReader(); if (!reader) return reply({ error: 'Request body required.' }, 400)
    let size = 0; const chunks: Uint8Array[] = []
    while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > 4 * 1024 * 1024) { await reader.cancel(); return reply({ error: 'Request exceeds 4 MiB.' }, 413) }; chunks.push(value) }
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch { return reply({ error: 'Invalid JSON.' }, 400) }
  if (!body || typeof body !== 'object' || Array.isArray(body) || typeof body.action !== 'string') return reply({ error: 'Invalid request.' }, 400)
  try {
    const { col, workspace } = await current()
    try {
      if (body.action === 'query') return reply(response(workspace, access.actor, body.query))
      if (body.action === 'options') return reply({ values: options(workspace, body.query) })
      if (body.action === 'preferences') {
        const p = await prefs(access.actor), value = preferences(workspace, body.preferences)
        if (body.preferenceRevision !== p.revision) return reply({ error: 'Your preferences changed in another tab. Reload before saving.' }, 409)
        if (p.revision === 0) {
          try { await p.col.insertOne({ _id: p.key, revision: 1, value }) } catch { return reply({ error: 'Preferences changed. Reload before saving.' }, 409) }
        } else {
          const saved = await p.col.replaceOne({ _id: p.key, revision: p.revision }, { _id: p.key, revision: p.revision + 1, value })
          if (saved.matchedCount !== 1) return reply({ error: 'Preferences changed. Reload before saving.' }, 409)
        }
        return reply({ preferences: value, preferenceRevision: p.revision + 1 })
      }
      if (body.action === 'export') {
        const backup = body.format === 'backup'
        if (!backup && body.format !== 'csv') throw Error('Unknown export format.')
        return new Response(backup ? JSON.stringify(workspace, null, 2) : csv(workspace, body.query), { headers: { ...privateHeaders, 'Content-Type': backup ? 'application/json' : 'text/csv;charset=utf-8', 'Content-Disposition': `attachment; filename="CCL-${backup ? 'backup.json' : 'results.csv'}"` } })
      }
      if (body.action === 'history') {
        if (!['tasks', 'requirements', 'scope', 'candidates'].includes(body.entity) || typeof body.search !== 'string' || body.search.length > 1000) throw Error('Invalid history query.')
        const list = workspace.history.filter((h: any) => h.entity === body.entity && h.recordId === body.id && JSON.stringify(h).toLowerCase().includes(body.search.toLowerCase())).reverse()
        return reply({ history: list })
      }
      if (body.action === 'comments') return reply({ comments: workspace.comments.filter((c: any) => c.taskId === body.id && (!body.preview || c.visibility === 'auditor')) })
      if (body.action === 'notifications') {
        const mine = workspace.team.filter((p: any) => p.subject === access.actor.subject && p.issuer === access.actor.issuer).map((p: any) => p.id)
        const owned = workspace.tasks.filter((t: any) => mine.includes(t.owner)).map((t: any) => t.id)
        return reply({ comments: workspace.comments.filter((c: any) => c.mentions.some((id: string) => mine.includes(id)) || owned.includes(c.taskId)).reverse() })
      }
    } catch (e: any) { return reply({ error: e.message || 'Invalid request.' }, 400) }
    if (body?.revision !== workspace.revision) return reply({ error: 'Another administrator saved changes. Reload before retrying; your edit was not saved.' }, 409)
    try { query(workspace, body.query) } catch { return reply({ error: 'Invalid table query.' }, 400) }
    let next
    try { next = apply(workspace, command(workspace, body, access.actor), access.actor) } catch (e: any) { return reply({ error: e.message || 'Invalid change.' }, 400) }
    const stored = { ...next }; delete stored.sourceCatalogue; delete stored.sourceRevision
    const result = await col.replaceOne({ _id: id, revision: workspace.revision }, { _id: id, ...stored })
    if (result.matchedCount !== 1) return reply({ error: 'Another administrator saved changes. Reload before retrying; your edit was not saved.' }, 409)
    const added = next.history.slice(workspace.history.length)
    return reply({ ...response(next, access.actor, body.query), undoBatch: body.action !== 'undo' && added.length && added.every((h: any) => ['tasks', 'requirements', 'scope'].includes(h.entity) && !['reviewedSources','reviewedDefinition','reviewNote'].includes(h.field)) ? added[0].batch : null })
  } catch { return reply({ error: 'Save failed. The server could not confirm the change. Reload before retrying.' }, 503) }
}
