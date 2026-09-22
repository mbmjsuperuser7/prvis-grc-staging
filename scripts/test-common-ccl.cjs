const assert=require('node:assert/strict'),fs=require('node:fs');
const {seed,apply,validate,sourceState}=require('../app/lib/ccl/common/model.cjs'),{query,csv}=require('../app/lib/ccl/common/query.cjs'),{command}=require('../app/lib/ccl/common/commands.cjs'),{sourceKey,digest}=require('../app/lib/ccl/common/sources.cjs');
const actor={subject:'staff-1',issuer:'issuer',name:'Reviewer'},s=seed();validate(s);
assert.equal(s.sourceCatalogue.length,495);assert.equal(s.tasks.length,432);assert.deepEqual(query(s).stats,[50,382,495]);
const links=s.tasks.flatMap(t=>t.sources.map(sourceKey));assert.equal(links.length,495);assert.equal(new Set(links).size,495);
const common=query(s).rows,unique=query(s,{tab:'unique'}).rows;
assert(common.every(r=>new Set(r.data.sources.map(s=>s.framework)).size>1));assert(unique.every(r=>r.data.sources.length===1));
assert.deepEqual(query(s,{tab:'unique'}).columns.slice(0,4).map(x=>x.label),['ID','Description','Framework','Source']);
assert(query(s).columns.some(c=>c.key==='sourceGDPR'));assert(!query(s,{tab:'unique'}).columns.some(c=>c.key==='sourceGDPR'));
const access=common.find(r=>r.data.sources.some(l=>l.framework==='iso-27001'&&l.taskId==='Task20'));assert.equal(access.data.sourceISO,'Task20');assert.equal(access.data.sourceSOC,'Task59');assert.equal(access.data.sourceGDPR,'Task145','Source shows original framework display number, not reused internal ID');
assert.equal(query(s,{search:'Task145'}).rows.some(r=>r.id===access.id),true);
assert(query(s,{category:'gdpr'}).rows.every(r=>r.data.sources.some(l=>l.framework==='gdpr')));
const snap=structuredClone(s),key=sourceKey(snap.tasks[0].sources[0]),source=snap.sourceCatalogue.find(x=>x.key===key);source.task='cook chicken tonight';source.signature=digest(source);assert.equal(sourceState(snap,snap.tasks[0]),'Review required');assert.equal(query(snap).rows[0].data.sourceReview,'Review required');
assert.throws(()=>apply(snap,{revision:0,action:'edit',changes:[{entity:'tasks',id:snap.tasks[0].id,field:'status',value:'Implemented'}]},actor),/Review/);
assert.throws(()=>apply(snap,{revision:0,action:'edit',changes:[{entity:'tasks',id:snap.tasks[0].id,field:'reviewedSources',value:{[key]:source.signature}}]},actor),/immutable/);
assert.throws(()=>apply(snap,{revision:0,action:'reviewSources',id:snap.tasks[0].id,note:'Reviewed',sourceRevision:'old'},actor),/Sources changed/);
const reviewed=apply(snap,{revision:0,action:'reviewSources',id:snap.tasks[0].id,note:'Reviewed revised action and retained source-specific conditions.',sourceRevision:digest(snap.sourceCatalogue.map(x=>[x.key,x.signature]))},actor);assert.equal(sourceState(reviewed,reviewed.tasks[0]),'Current');assert(reviewed.history.some(h=>h.field==='reviewedSources'&&h.actor.subject===actor.subject));
const malicious=structuredClone(s);malicious.tasks[0].sources.push(malicious.tasks[1].sources[0]);assert.throws(()=>validate(malicious),/exactly once/);
const patch={revision:0,action:'cell',tab:'tasks',key:s.tasks[0].id,field:'task',value:'=Spreadsheet formula'};const changed=apply(s,command(s,patch,actor),actor);assert(csv(changed,{}).includes("'=Spreadsheet formula"));assert.equal(s.sourceCatalogue[0].task,seed().sourceCatalogue[0].task);
async function api(){const {harness}=require('./common-test-harness.cjs'),h=harness();let res=await h.fetch('');assert.equal(res.status,200);const body=await res.json();assert.equal(body.workspace.sourceCatalogue.length,495);assert.equal(body.projection.rows.length,50);const post=body=>h.fetch('',{method:'POST',headers:{'content-type':'application/json','x-prvis-ccl':'common-editor'},body:JSON.stringify(body)});
let r=await post({action:'cell',revision:0,tab:'tasks',key:s.tasks[0].id,field:'task',value:'Updated common task'});assert.equal(r.status,200);assert.equal(h.workspace.tasks[0].task,'Updated common task');assert(!h.workspace.sourceCatalogue,'Source definitions are read live, not persisted into a second master');
r=await post({action:'cell',revision:0,tab:'tasks',key:s.tasks[0].id,field:'task',value:'Stale'});assert.equal(r.status,409);
for(const roles of [[],['prvis_admin'],['org_admin'],['tenant_admin']]){h.claims={sub:'blocked',realm_access:{roles}};assert.equal((await h.fetch('')).status,403);assert.equal((await post({action:'query'})).status,403);}h.claims=null;assert.equal((await h.fetch('')).status,401);
h.claims={sub:'staff-1',iss:'issuer',realm_access:{roles:['global_admin']}};
// Read current source workspace edits, not only the packaged catalogue.
const iso=require('../app/lib/ccl/iso27001/model.cjs').seed(JSON.parse(JSON.parse(fs.readFileSync(require.resolve('../app/lib/ccl/approved/iso-27001.json'))).html.match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)[1]));iso.tasks.find(t=>t.id==='Task3').task='Changed upstream';h.docs.set('ccl_iso27001_workspaces:iso27001-staff-catalogue-v2',{_id:'iso27001-staff-catalogue-v2',...iso});const refreshed=await (await h.fetch('')).json();assert.equal(refreshed.projection.rows[0].data.sourceReview,'Review required');assert(refreshed.workspace.sourceCatalogue.some(x=>x.task==='Changed upstream'));
assert(!refreshed.workspace.sourceCatalogue.some(x=>'custom'in x||'owner'in x||'status'in x));
console.log('Common CCL: 495-source exhaustive partition, 50 shared outcomes, 382 unique tasks, exact source numbers, filtering, drift detection, reviewed source signatures, immutable mappings, live source reads, source isolation, permissions, conflict handling and CSV safety pass.');}
api().catch(e=>{console.error(e);process.exit(1)});
