const assert=require('node:assert/strict');
const {definitions,frameworks}=require('../app/lib/engagement-templates/seed.cjs'),m=require('../app/lib/engagement-templates/model.cjs'),{checkFrameworkEntitlements,prepareCopy}=require('../app/lib/engagement-templates/entitlement.cjs'),{harness}=require('./template-test-harness.cjs');
const actor={subject:'admin',issuer:'issuer',name:'Admin'};
async function main(){
 for(const f of Object.keys(frameworks)){const defs=definitions(f);assert.equal(defs.length,5);defs.forEach(d=>m.validate(d,true));const base=defs.find(d=>d.kind==='framework');assert.equal(base.rows.filter(r=>r.section==='Task').length,{'iso-27001':157,soc2:182,gdpr:156}[f]);assert(base.rows.some(r=>r.section==='Requirement'));assert(!base.rows.some(r=>r.owner||r.status||r.result));}
 let d=m.create(definitions('iso-27001')[0],actor);const run=b=>d=m.change(d,{...b,revision:d.revision},actor);
 assert.throws(()=>m.change(d,{action:'publish',revision:0,note:'Review'},actor),/changed/);
 run({action:'cell',rowId:'business',field:'description',value:'Business context revised'});run({action:'undo'});assert.equal(d.draft.rows[0].description,'Business activities and industry');
 run({action:'publish',note:'Reviewed scoping prompts'});const v1=structuredClone(d.published[0]);assert.throws(()=>run({action:'cell',rowId:'business',field:'description',value:'Oops'}),/draft/);run({action:'revise'});run({action:'cell',rowId:'business',field:'description',value:'New description'});run({action:'publish',note:'Updated prompt'});assert.deepEqual(d.published[0],v1);assert.equal(d.published.length,2);
 run({action:'archive',note:'Retired'});assert.equal(m.definition(d,false),null);run({action:'restore',note:'Reconsider'});run({action:'restoreVersion',version:1});assert.equal(d.draft.rows[0].description,v1.definition.rows[0].description);
 const cycle=m.create(definitions('iso-27001')[2],actor);cycle.draft.rows[0].dependencies='baseline';assert.throws(()=>m.validate(cycle.draft,true),/cycle/);
 const missing=m.create(definitions('soc2')[2],actor);missing.draft.rows[0].dependencies='unknown';assert.throws(()=>m.validate(missing.draft,true),/Dependencies/);
 assert.throws(()=>m.change(d,{action:'metadata',frameworks:['gdpr'],revision:d.revision},actor),/source framework/);
 assert.equal(m.permissions({sub:'x',realm_access:{roles:['org_admin']}}).read,false);assert.equal(m.permissions({sub:'x',realm_access:{roles:['consultant']}}).write,false);
 let ent={active:true,quantity:null,used:0,validFrom:'2020-01-01',validUntil:null},grant={status:'active',validUntil:null};const get=async name=>({findOne:async q=>q.orgId==='customer'&&q.feature===(name==='entitlements'?'iso27001':'grc')?structuredClone(name==='entitlements'?ent:grant):null});
 await checkFrameworkEntitlements(get,'customer',['iso-27001']);await assert.rejects(checkFrameworkEntitlements(get,'customer',['iso-27001','soc2']));
 await assert.rejects(checkFrameworkEntitlements(async()=>{throw Error('Offline')},'customer',['iso-27001']));grant.validUntil='2020-01-01';await assert.rejects(checkFrameworkEntitlements(get,'customer',['iso-27001']));grant.validUntil=null;ent.validFrom='2099-01-01';await assert.rejects(checkFrameworkEntitlements(get,'customer',['iso-27001']));ent.validFrom='2020-01-01';
 await assert.rejects(prepareCopy({doc:d,orgId:'customer',actor,authorizeTenant:async()=>false,getIdentityCollection:get}));const copy=await prepareCopy({doc:d,orgId:'customer',actor,authorizeTenant:async()=>true,getIdentityCollection:get});assert.equal(copy.sourceVersion,2);for(const k of ['people','assets','evidence','results','subtasks'])assert.deepEqual(copy[k],[]);assert.deepEqual(copy.answers,{});assert.equal(copy.definition.frameworks.length,1);
 const h=harness(),post=async body=>h.fetch('/api/admin/engagement-templates',{method:'POST',headers:{'Content-Type':'application/json','x-prvis-templates':'admin-editor'},body:JSON.stringify(body)});
 const list=await (await h.fetch('/api/admin/engagement-templates')).json();assert.equal(list.templates.length,15);const id='iso-27001-scoping';let r=await post({action:'publish',id,revision:1,note:'Reviewed'});assert.equal(r.status,200);assert.equal((await r.json()).template.version,1);
 r=await post({action:'revise',id,revision:1});assert.equal(r.status,409);
 h.claims={sub:'consultant',realm_access:{roles:['consultant']}};const available=await(await h.fetch('/api/admin/engagement-templates')).json();assert.equal(available.templates.length,1);assert.equal((await post({action:'archive',id,revision:2,note:'No'})).status,403);assert.equal((await post({action:'getPreferences'})).status,200);
 h.claims={sub:'tenant',realm_access:{roles:['org_admin']}};assert.equal((await h.fetch('/api/admin/engagement-templates')).status,403);h.claims=null;assert.equal((await h.fetch('/api/admin/engagement-templates')).status,401);
 console.log('PASS: 15 seed templates; source coverage; immutable versions; history/undo; cycle checks; strict grants; empty copies; server roles; consultant visibility; stale writes.');
}
main().catch(e=>{console.error(e);process.exit(1)});
