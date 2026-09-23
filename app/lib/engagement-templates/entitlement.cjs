'use strict';
// Read grant.prvis.com's existing authoritative records. Never issue grants here.
const features={'iso-27001':'iso27001',soc2:'soc2',gdpr:'gdpr'};
const valid=(r,now)=>r&&(!r.validFrom||Number.isFinite(Date.parse(r.validFrom))&&Date.parse(r.validFrom)<=now)&&(r.validUntil===null||r.validUntil===undefined||Number.isFinite(Date.parse(r.validUntil))&&Date.parse(r.validUntil)>now);
async function checkFrameworkEntitlements(getIdentityCollection,orgId,tags){
 if(typeof orgId!=='string'||!orgId.trim()||!Array.isArray(tags)||!tags.length||tags.some(f=>!Object.hasOwn(features,f)))throw Error('A tenant and valid framework tags are required.');
 const ent=await getIdentityCollection('entitlements'),grants=await getIdentityCollection('grants');const now=Date.now();
 for(const framework of tags){const feature=features[framework];const [e,g]=await Promise.all([ent.findOne({orgId,product:'grc',feature,active:true}),grants.findOne({orgId,feature:'grc',module:feature,status:'active'})]);
  if(!valid(e,now)||!valid(g,now)||e.quantity!=null&&(!Number.isFinite(e.quantity)||!Number.isFinite(e.used)||e.used>=e.quantity))throw Error('Tenant does not have an active grant for '+framework+'. No template can be copied.');
 }
 return true;
}
// Shared boundary for the later tenant import route. Authorization is required before any copy.
async function prepareCopy({doc,orgId,actor,authorizeTenant,getIdentityCollection}){
 if(!actor?.subject||typeof authorizeTenant!=='function'||!await authorizeTenant(actor,orgId))throw Error('Access to this tenant is required.');
 if(doc.status==='Archived'||!doc.published.length)throw Error('Only a published template can be copied.');
 const version=doc.published.at(-1);await checkFrameworkEntitlements(getIdentityCollection,orgId,version.definition.frameworks);
 return {orgId,sourceTemplateId:doc.id,sourceVersion:version.version,sourceDigest:version.digest,definition:structuredClone(version.definition),answers:{},people:[],assets:[],evidence:[],results:[],subtasks:[]};
}
module.exports={features,checkFrameworkEntitlements,prepareCopy};
