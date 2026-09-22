const fs=require('node:fs'),assert=require('node:assert/strict');
const doc=JSON.parse(fs.readFileSync(require.resolve('../app/lib/ccl/approved/gdpr.json'))),c=JSON.parse(doc.html.match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)[1]);
const {seed,validate,apply,refId}=require('../app/lib/ccl/gdpr/model.cjs'),{query}=require('../app/lib/ccl/gdpr/query.cjs'),{command}=require('../app/lib/ccl/gdpr/commands.cjs');
const s=seed(c),actor={subject:'reviewer',issuer:'test',name:'Reviewer'};
assert.equal(c.tasks.length,156);assert.equal(c.requirements.length,188);assert.equal(c.articles.length,99);assert.equal(c.mappings.length,245);assert.equal(c.retiredTasks.length,29);
for(const key of ['id','number','task'])assert.equal(new Set(c.tasks.map(t=>t[key])).size,c.tasks.length);
const refs=new Set(c.requirements.map(r=>r.ref));
for(const t of c.tasks){assert.equal(t.primaryRefs.length,1);for(const ref of [...t.primaryRefs,...t.supportingRefs])assert(refs.has(ref));assert(t.acceptance&&t.boundary&&t.applicability);const row=s.tasks.find(x=>x.id===t.id);assert.equal(row.task,t.task);assert.equal(row.acceptance,t.acceptance);assert.equal(row.boundary,t.boundary);assert.equal(row.scope,t.scope);assert.equal(row.isoControl,t.isoControl);assert.deepEqual([row.primary,...row.supporting.map(m=>m.ref)],[...t.primaryRefs,...t.supportingRefs].map(refId));}
for(const a of c.articles){assert(a.disposition&&a.reason);assert(s.requirements.some(r=>r.family==='Article'&&r.code===a.id&&r.reason===a.reason));}
for(const old of c.retiredTasks){assert(old.replacementIds.length>1);for(const id of old.replacementIds)assert(s.tasks.some(t=>t.id===id));assert(!s.tasks.some(t=>t.id===old.id));}
validate(s);
assert.deepEqual(query(s).stats,[156,188,99]);assert.equal(query(s,{tab:'mappings'}).rows.length,245);
assert.equal(query(s,{tab:'articles',type:'Technical'}).rows.length,99,'Task type filter must not empty article views');
assert.equal(query(s,{tab:'requirements',type:'Technical'}).rows.length,188);
const change=(entity,id,field,value)=>apply(s,{revision:0,action:'edit',changes:[{entity,id,field,value}]},actor);
assert.throws(()=>change('requirements',s.requirements[0].id,'family','Article'),/immutable/);
assert.throws(()=>change('tasks',s.tasks[0].id,'primary','article_2'));
const definition=s.requirements.find(r=>r.classification==='Definition / supporting reference only');assert.throws(()=>change('tasks',s.tasks[0].id,'primary',definition.id));
assert.throws(()=>change('tasks',s.tasks[0].id,'review','2026-02-30'));
const oldId=c.retiredTasks[0].id,current=s.tasks[0].id;
const legacy={version:1,catalogue:s.previousCatalogue,project:'Previous project',team:[],columns:[{id:'notes',title:'Notes'}],records:{[oldId]:{status:'Completed',evidence:'Old split task proof',notes:{}},[current]:{status:'Completed',evidence:'Original evidence',notes:{notes:'preserved'}}},applicability:{[oldId]:{decision:'Applicable',reason:'Old combined decision',review:'2026-10-01'}}};
const migrated=apply(s,command(s,{action:'importText',revision:0,text:JSON.stringify(legacy)},actor),actor);
assert.equal(migrated.tasks[0].status,'In progress');assert.equal(migrated.tasks[0].custom.notes,'preserved');assert.equal(migrated.legacyArchive.backup.records[oldId].evidence,'Old split task proof');
for(const id of c.retiredTasks[0].replacementIds){const t=migrated.tasks.find(t=>t.id===id);assert.equal(t.decision,'Not assessed');}
assert(migrated.history.every(h=>h.actor.subject===actor.subject));
assert(query(s,{search:s.tasks[0].boundary}).rows.some(r=>r.id===current),'Hidden task boundary searchable');
const html=doc.html;assert(!html.includes('localStorage'));assert(!html.includes("function validate("));assert(!html.includes('Type I evidence'));
console.log('GDPR structure, source-field preservation, 245 mappings, 29 split records, article views, migration isolation and server validation pass. This verifies structure, not legal completeness or semantic relevance of future edits.');
