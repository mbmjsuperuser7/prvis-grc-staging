import type { NextRequest } from 'next/server'
import { createHash } from 'node:crypto'
import { claimsFromCookie } from '@/lib/session'
import { getSystemCollection, getIdentityCollection, getUserCollection } from '@prvis/db'
import { can } from '@prvis/pbac'
import { privateHeaders } from '@/lib/ccl/approved-response'
const model = require('./model.cjs')
const { checkFrameworkEntitlements } = require('@/lib/engagement-templates/entitlement.cjs')
const reply = (body: unknown, status=200) => Response.json(body,{status,headers:privateHeaders})
const reject=(message:string,status=403):never=>{throw Object.assign(new Error(message),{status})}
async function identity(req:NextRequest){
 const c=await claimsFromCookie(req.cookies.get(process.env.SESSION_COOKIE_NAME||'prvis_session')?.value)
 if(!c?.sub)reject('Sign in to access Risk Management.',401)
 return {claims:c,roles:c.realm_access?.roles||[],actor:{subject:c.sub,issuer:c.iss||'',name:c.name||c.preferred_username||c.sub}}
}
async function masterCollection(){const col:any=await getSystemCollection('grc_risk_master');await col.updateOne({_id:'risk-management'},{$setOnInsert:model.master({subject:'prvis-risk-seed-v1',name:'PRVIS seed'})},{upsert:true});return col}
const valid=(r:any)=>r&&(!r.validFrom||Number.isFinite(Date.parse(r.validFrom))&&Date.parse(r.validFrom)<=Date.now())&&(!r.validUntil||Number.isFinite(Date.parse(r.validUntil))&&Date.parse(r.validUntil)>Date.now())
async function tenantAccess(a:any,write=false){
 const orgId=a.claims.activeOrgId
 if(typeof orgId!=='string'||!orgId||orgId==='e2e-test-org')reject('Select an authorised customer organisation.')
 const orgs=await getIdentityCollection('orgs'),org:any=await orgs.findOne({_id:orgId as any})
 if(!org||!['eu','emea','eu-west-1','us','americas','us-east-1','apac','ap-southeast-1'].includes(org.region))reject('Customer regional storage is not configured.')
 const feature=process.env.RISK_MODULE_ENTITLEMENT||'risk-management'
 const ent=await getIdentityCollection('entitlements'),grants=await getIdentityCollection('grants')
 const [e,g]=await Promise.all([ent.findOne({orgId,product:'grc',feature,active:true}),grants.findOne({orgId,feature:'grc',module:feature,status:'active'})])
 if(!valid(e)||!valid(g))reject('An active Risk Management grant is required for this tenant.')
 if(!await can(a.claims.sub,orgId,'grc',write?'write':'read','methodology','risk-management'))reject('You are not assigned access to this tenant’s Risk Management module.')
 return {orgId,region:org.region}
}
async function readBody(req:NextRequest){
 const origin=process.env.APP_PUBLIC_URL
 if(!origin||req.headers.get('origin')!==new URL(origin).origin||req.headers.get('x-prvis-risk')!=='workspace'||!req.headers.get('content-type')?.startsWith('application/json'))reject('Same-origin JSON request required.')
 const reader=req.body?.getReader();if(!reader)reject('Request body is required.',400)
 const chunks:Uint8Array[]=[];let length=0
 while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>2*1024*1024){await reader.cancel();reject('Request exceeds 2 MiB.',413)}chunks.push(value)}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{reject('Invalid JSON.',400)}
}
function publicMaster(doc:any,write:boolean){if(write)return doc;const v=doc.versions.at(-1);if(!v||doc.status==='Archived')return null;return {id:doc.id,revision:doc.revision,status:'Published',draft:v.definition,versions:[{version:v.version,at:v.at,note:v.note}],history:[]}}
export async function handle(req:NextRequest,mode:'admin'|'tenant'){
 try{
  const a=await identity(req),writing=req.method==='POST',b=writing?await readBody(req):null
  if(mode==='admin'){
   const write=a.roles.some((r:string)=>['global_admin','prvis_admin'].includes(r));if(!write&&!a.roles.includes('consultant'))reject('Admin template-library access required.')
   if(writing&&!write)reject('Only PRVIS administrators may change the master.')
   const col=await masterCollection(),doc=await col.findOne({_id:'risk-management'})
   if(!writing)return reply({document:publicMaster(doc,write),permissions:{write},actor:a.actor})
   let next;try{next=model.changeMaster(doc,b,a.actor)}catch(e:any){reject(e.message,b.revision!==doc.revision?409:400)}
   const result=await col.replaceOne({_id:'risk-management',revision:doc.revision},{...next,_id:'risk-management'})
   if(result.matchedCount!==1)reject('Another administrator saved first. Reload before retrying.',409)
   return reply({document:next,permissions:{write},actor:a.actor})
  }
  const tenant=await tenantAccess(a,writing),col:any=await getUserCollection(tenant.region,'grc_risk_modules')
  const key=tenant.orgId // MongoDB _id guarantees one module per tenant, including concurrent deployment.
  const doc=await col.findOne({_id:key,orgId:tenant.orgId})
  const write=writing||await can(a.claims.sub,tenant.orgId,'grc','write','methodology','risk-management')
  if(!writing)return reply({document:doc,permissions:{write},actor:a.actor})
  if(b.action==='deploy'){
   if(doc)reject('This tenant already has a Risk Management module.',409)
   const masters=await masterCollection(),source=await masters.findOne({_id:'risk-management'})
   const tags=source.versions.at(-1)?.definition.frameworks||[]
   if(tags.length)await checkFrameworkEntitlements(getIdentityCollection,tenant.orgId,tags)
   const next=model.deploy(source,tenant.orgId,a.actor)
   try{await col.insertOne({...next,_id:key,orgId:tenant.orgId})}catch(e:any){if(e.code===11000)reject('This tenant already has a Risk Management module.',409);throw e}
   return reply({document:next,permissions:{write},actor:a.actor},201)
  }
  if(!doc)reject('Deploy the published template first.',404)
  if(b.action==='saveDefinition'&&!a.roles.some((r:string)=>['global_admin','prvis_admin','tenant_admin','org_admin'].includes(r)))reject('A tenant administrator must approve configuration changes.')
  // Framework entitlement tags are provenance, not customer-editable permissions.
  if(b.action==='saveDefinition'&&JSON.stringify(b.definition?.frameworks)!==JSON.stringify(doc.definition.frameworks))reject('Source framework tags cannot be changed in a tenant copy.')
  let next;try{next=model.changeTenant(doc,b,a.actor,a.roles)}catch(e:any){reject(e.message,b.revision!==doc.revision?409:400)}
  const result=await col.replaceOne({_id:key,orgId:tenant.orgId,revision:doc.revision},{...next,_id:key,orgId:tenant.orgId})
  if(result.matchedCount!==1)reject('Another user saved first. Reload before retrying.',409)
  return reply({document:next,permissions:{write},actor:a.actor})
 }catch(e:any){return reply({error:e.status?e.message:'The server could not confirm this operation. Reload before retrying.'},e.status||503)}
}
export async function page(req:NextRequest,mode:'admin'|'tenant'){
 try{const a=await identity(req);if(mode==='admin'){if(!a.roles.some((r:string)=>['global_admin','prvis_admin','consultant'].includes(r)))reject('Admin template-library access required.')}else await tenantAccess(a)
 const {html}=(await import('./page.json')).default
 const script=html.match(/<script>([\s\S]*?)<\/script>/)![1],hash=createHash('sha256').update(script).digest('base64')
 return new Response(html,{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`default-src 'self'; script-src 'sha256-${hash}'; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'`}})
 }catch(e:any){return reply({error:e.status?e.message:'Risk Management is unavailable.'},e.status||503)}
}
