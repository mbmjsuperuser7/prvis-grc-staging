import type { NextRequest } from 'next/server'
import { createHash } from 'node:crypto'
import { claimsFromCookie } from '@/lib/session'
import { getSystemCollection } from '@prvis/db'
import { privateHeaders } from '@/lib/ccl/approved-response'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:privateHeaders})
async function handle(req:NextRequest,write=false){
 const c=await claimsFromCookie(req.cookies.get(process.env.SESSION_COOKIE_NAME||'prvis_session')?.value)
 if(!c?.sub)return reply({error:'Sign in required.'},401)
 if(!(c.realm_access?.roles||[]).some((r:string)=>['global_admin','prvis_admin','consultant'].includes(r)))return reply({error:'GRC administration access required.'},403)
 try{
  const key=createHash('sha256').update(JSON.stringify([c.iss||'',c.sub])).digest('hex'),col:any=await getSystemCollection('grc_admin_preferences')
  if(!write){const saved=await col.findOne({_id:key});return reply({theme:saved?.theme==='dark'?'dark':'light'})}
  if(req.headers.get('origin')!==new URL(process.env.APP_PUBLIC_URL||'https://grc.prvis.com').origin||req.headers.get('x-prvis-admin')!=='preferences'||!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'Same-origin JSON request required.'},403)
  const reader=req.body?.getReader();if(!reader)return reply({error:'Theme required.'},400)
  let bytes=0;const chunks:Uint8Array[]=[];while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>1024){await reader.cancel();return reply({error:'Request too large.'},413)}chunks.push(value)}
  let b;try{b=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return reply({error:'Invalid JSON.'},400)}
  if(!['dark','light'].includes(b?.theme))return reply({error:'Choose light or dark theme.'},400)
  await col.updateOne({_id:key},{$set:{theme:b.theme}},{upsert:true});return reply({theme:b.theme})
 }catch{return reply({error:'Unable to save or load preferences.'},503)}
}
export const GET=(req:NextRequest)=>handle(req)
export const POST=(req:NextRequest)=>handle(req,true)
