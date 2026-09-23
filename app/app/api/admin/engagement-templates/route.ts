import type { NextRequest } from 'next/server'
import { claimsFromCookie } from '@/lib/session'
import { getSystemCollection } from '@prvis/db'
import { privateHeaders } from '@/lib/ccl/approved-response'
const model = require('@/lib/engagement-templates/model.cjs')
const seeds = require('@/lib/engagement-templates/seed.cjs')
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: privateHeaders })
async function access(req: NextRequest) {
 const claims = await claimsFromCookie(req.cookies.get(process.env.SESSION_COOKIE_NAME || 'prvis_session')?.value)
 const permissions = model.permissions(claims)
 if (!permissions.read) return { error: reply({ error: claims ? 'Admin template-library access required.' : 'Sign in to access templates.' }, claims ? 403 : 401) }
 return { permissions, actor: { subject: claims.sub, issuer: claims.iss || '', name: claims.name || claims.preferred_username || claims.sub } }
}
async function collection() {
 const col: any = await getSystemCollection('grc_engagement_templates')
 // Idempotent initial seed; never replace an edited or published master.
 for (const framework of Object.keys(seeds.frameworks)) {
  const ids = seeds.ids.filter((id:string)=>id.startsWith(framework+'-'))
  const existing = await Promise.all(ids.map((id:string)=>col.findOne({_id:id})))
  if (existing.some((doc:any)=>!doc)) for (const definition of seeds.definitions(framework)) {
   const doc = model.create(definition, { subject: 'template-seed-v1', issuer: 'prvis', name: 'PRVIS template seed' })
   await col.updateOne({ _id: doc.id }, { $setOnInsert: doc }, { upsert: true })
  }
 }
 return col
}
export async function GET(req: NextRequest) {
 const a = await access(req); if (a.error) return a.error
 try {
  const col = await collection(), id = req.nextUrl.searchParams.get('id')
  if (id) { const doc = await col.findOne({ _id: id }); if (!doc || !model.definition(doc, a.permissions.write)) return reply({ error: 'Template not found.' }, 404)
   return reply({ ...model.project(doc, {}, a.permissions.write), permissions: a.permissions }) }
  const search = (req.nextUrl.searchParams.get('search') || '').slice(0,1000).toLowerCase(), kind = req.nextUrl.searchParams.get('kind'), framework = req.nextUrl.searchParams.get('framework'), archived = req.nextUrl.searchParams.get('archived') === 'true'
  const docs = await col.find({}).sort({ createdAt: 1 }).toArray()
  return reply({ permissions: a.permissions, templates: docs.filter((d: any) => (d.status === 'Archived') === archived).filter((d: any) => { const v = model.definition(d,a.permissions.write); return v && JSON.stringify(v).toLowerCase().includes(search) }).map((d: any) => model.summary(d,a.permissions.write)).filter((d: any) => d && (!kind || d.kind === kind) && (!framework || d.frameworks.includes(framework))) })
 } catch { return reply({ error: 'The template library could not be loaded. Retry when storage is available.' }, 503) }
}
export async function POST(req: NextRequest) {
 const a = await access(req); if (a.error) return a.error
 if (req.headers.get('origin') !== new URL(process.env.APP_PUBLIC_URL || 'https://grc.prvis.com').origin || req.headers.get('x-prvis-templates') !== 'admin-editor' || !req.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'Same-origin JSON request required.' }, 403)
 let b: any
 try { const reader = req.body?.getReader(); if (!reader) throw Error(); const chunks: Uint8Array[] = []; let length = 0; while (true) { const {done,value} = await reader.read(); if (done) break; length += value.byteLength; if (length > 1024*1024) { await reader.cancel(); return reply({ error: 'Request exceeds 1 MiB.' },413) }; chunks.push(value) }; b = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (!b || typeof b.action !== 'string') throw Error() } catch { return reply({ error: 'Invalid JSON request.' },400) }
 if (!['query','options','history','rowDetail','getPreferences','preferences'].includes(b.action) && !a.permissions.write) return reply({ error: 'Only Global admin and PRVIS admin can change master templates.' },403)
 try {
  if (b.action === 'getPreferences' || b.action === 'preferences') {
   const { createHash } = await import('node:crypto')
   const key = createHash('sha256').update(JSON.stringify([a.actor.issuer,a.actor.subject])).digest('hex')
   const pc: any = await getSystemCollection('grc_template_preferences'), saved = await pc.findOne({_id:key}), revision = saved?.revision || 0
   if (b.action === 'getPreferences') return reply({preferences:saved?.value||{},preferenceRevision:revision})
   const p=b.preferences
   if (!p || !['light','dark'].includes(p.theme) || !Array.isArray(p.hidden) || p.hidden.length>100 || p.hidden.some((k:any)=>typeof k!=='string'||k.length>160) || !p.widths || typeof p.widths!=='object' || Array.isArray(p.widths) || Object.keys(p.widths).length>100 || Object.entries(p.widths).some(([k,v]:any)=>!model.safe(k.replace(/^custom\./,''))||!Number.isFinite(v)||v<100||v>900)) return reply({error:'Invalid layout preferences.'},400)
   if (b.preferenceRevision!==revision) return reply({error:'Layout changed in another tab. Reload before saving.'},409)
   const value={theme:p.theme,hidden:p.hidden,widths:p.widths}
   if (!saved) { try { await pc.insertOne({_id:key,revision:1,value}) } catch { return reply({error:'Layout changed. Reload before saving.'},409) } }
   else { const result=await pc.replaceOne({_id:key,revision},{_id:key,revision:revision+1,value});if(result.matchedCount!==1)return reply({error:'Layout changed. Reload before saving.'},409) }
   return reply({preferences:value,preferenceRevision:revision+1})
  }
  const col = await collection()
  if (b.action === 'create') {
   const { randomUUID } = await import('node:crypto')
   const definition = { id:'template-'+randomUUID(), title:b.title, description:b.description||'', kind:b.kind, frameworks:b.frameworks, rows:[], columns:[], source:{version:'custom'}, rules:{ assessment:'No result = Not assessed.', progress:'Subtasks roll up to one parent framework task.' } }
   const doc = model.create(definition,a.actor); await col.insertOne({_id:doc.id,...doc}); return reply(model.project(doc),201)
  }
  if (!model.safe(b.id)) return reply({error:'Invalid template ID.'},400)
  const doc = await col.findOne({_id:b.id}); if (!doc || !model.definition(doc,a.permissions.write)) return reply({error:'Template not found.'},404)
  if (b.action === 'query') return reply(model.project(doc,b.query,a.permissions.write))
  if (b.action === 'rowDetail') { const d = model.definition(doc,a.permissions.write), row = d.rows.find((r:any)=>r.id===b.rowId); return row ? reply({row}) : reply({error:'Row not found.'},404) }
  if (b.action === 'options') {
   const p = model.project(doc,{},a.permissions.write); if (!p.columns.some((c:any)=>c.key===b.field)) return reply({error:'Invalid column.'},400)
   const d = model.definition(doc,a.permissions.write), values = [...new Set(d.rows.filter((r:any)=>!!r.deleted===!!b.query?.deleted).map((r:any)=>String(b.field.startsWith('custom.')?r.custom[b.field.slice(7)]||'':r[b.field]??'')))].filter((v:any)=>v.toLowerCase().includes(String(b.search||'').slice(0,1000).toLowerCase())).sort()
   return reply({values})
  }
  if (b.action === 'history') { if (!a.permissions.write) return reply({error:'Master history requires admin access.'},403); const term=String(b.search||'').slice(0,1000).toLowerCase();return reply({history:doc.history.filter((h:any)=>JSON.stringify(h).toLowerCase().includes(term)).slice().reverse()}) }
  if (b.revision !== doc.revision) return reply({error:'Another administrator changed this template. Reload before saving; your edit was not saved.'},409)
  let next
  try { next = model.change(doc,b,a.actor) } catch(e:any) { return reply({error:e.message},400) }
  const result = await col.replaceOne({_id:doc.id,revision:doc.revision},{...next,_id:doc.id})
  if (result.matchedCount!==1) return reply({error:'Another administrator saved first. Reload before retrying.'},409)
  return reply(model.project(next,b.query,a.permissions.write))
 } catch { return reply({error:'The server could not confirm this operation. Reload before retrying.'},503) }
}
