'use strict';
const {randomUUID,createHash}=require('node:crypto');
const {frameworks,row}=require('./seed.cjs');
const kinds=['scoping','framework','implementation','maintenance','subtasks'];
const editable=['description','section','instructions','completionRule','evidence','assessmentMethod','passRule','frequency','trigger','subject','dependencies','sourceRefs','anchor','offsetDays','required'];
const safe=s=>typeof s==='string'&&/^[A-Za-z0-9_.-]{1,120}$/.test(s)&&!['__proto__','prototype','constructor'].includes(s);
const text=(s,n=16000)=>typeof s==='string'&&s.length<=n;
const fail=m=>{throw Error(m)};
const now=()=>new Date().toISOString();
function permissions(claims){const r=claims?.realm_access?.roles||[];const verified=typeof claims?.sub==='string'&&!!claims.sub.trim();return {read:verified&&r.some(x=>['global_admin','prvis_admin','consultant'].includes(x)),write:verified&&r.some(x=>['global_admin','prvis_admin'].includes(x))};}
function create(definition,actor){validate(definition);return {id:definition.id,revision:1,status:'Draft',draft:structuredClone(definition),published:[],history:[{id:randomUUID(),at:now(),actor,action:'Created',oldValue:null,newValue:definition.title}],createdAt:now(),updatedAt:now()};}
function validate(d,publish=false){
 if(!d||!safe(d.id)||!text(d.title,200)||!d.title.trim()||!text(d.description,4000)||!kinds.includes(d.kind))fail('A title and valid template type are required.');
 if(!Array.isArray(d.frameworks)||!d.frameworks.length||new Set(d.frameworks).size!==d.frameworks.length||d.frameworks.some(x=>!Object.hasOwn(frameworks,x)))fail('Select the required framework entitlement tags. All selected tags are required for import.');
 if(d.source?.framework&&!d.frameworks.includes(d.source.framework))fail('The source framework entitlement tag cannot be removed.');
 if(!Array.isArray(d.rows)||d.rows.length>3000||new Set(d.rows.map(r=>r.id)).size!==d.rows.length)fail('Invalid or duplicate template rows.');
 if(!Array.isArray(d.columns)||d.columns.length>30||new Set(d.columns.map(c=>c.id)).size!==d.columns.length||new Set(d.columns.map(c=>c.title.toLowerCase())).size!==d.columns.length)fail('Invalid custom columns.');
 for(const c of d.columns)if(!safe(c.id)||!text(c.title,80)||!c.title.trim())fail('Invalid column title.');
 const active=new Set(d.rows.filter(r=>!r.deleted).map(r=>r.id));
 for(const r of d.rows){
  if(!safe(r.id)||!text(r.description,16000)||!r.description.trim()||typeof r.required!=='boolean'||typeof r.deleted!=='boolean')fail('Each row needs a unique ID and description.');
  for(const f of editable.filter(k=>k!=='required'))if(!text(r[f]))fail('Invalid '+f+'.');
  if(!['Once','Monthly','Quarterly','Annual','Event','Configured in engagement'].includes(r.frequency)||!['Organisation','Person','Asset'].includes(r.subject))fail('Invalid schedule or subject.');
  if(r.offsetDays!==''&&(!/^-?\d{1,4}$/.test(r.offsetDays)))fail('Day offset must be an integer or blank.');
  if(!r.custom||typeof r.custom!=='object'||Array.isArray(r.custom)||Object.entries(r.custom).some(([k,v])=>!d.columns.some(c=>c.id===k)||!text(v)))fail('Invalid custom field.');
  if(publish&&!r.deleted){
   for(const dep of r.dependencies.split(',').map(x=>x.trim()).filter(Boolean))if(!active.has(dep)||dep===r.id)fail('Dependencies must reference active rows and cannot reference themselves.');
   if(d.kind!=='framework'&&(!r.instructions.trim()||!r.completionRule.trim()))fail('Every active row needs guidance and a completion rule before publishing.');
  }
 }
 if(publish){
  if(!active.size)fail('Add at least one active row before publishing.');
  const visited=new Set(),stack=new Set();function visit(id){if(stack.has(id))fail('Dependencies contain a cycle.');if(visited.has(id))return;stack.add(id);for(const dep of d.rows.find(r=>r.id===id).dependencies.split(',').map(x=>x.trim()).filter(Boolean))visit(dep);stack.delete(id);visited.add(id);}for(const id of active)visit(id);
 }
 if(Buffer.byteLength(JSON.stringify(d))>4*1024*1024)fail('Template exceeds 4 MiB.');
}
function change(current,b,actor){
 if(b.revision!==current.revision)fail('This template changed. Reload before saving; your draft was not saved.');
 const n=structuredClone(current);let oldValue,newValue;const before=structuredClone(n.draft);
 if(b.action==='revise'){if(n.status!=='Published')fail('Only a published template can start a revision.');n.status='Draft';oldValue='Published';newValue='Draft';}
 else if(b.action==='publish'){if(n.status!=='Draft')fail('Only drafts can be published.');if(!text(b.note,2000)||!b.note.trim())fail('Record a publication note.');validate(n.draft,true);const version=n.published.length+1;const definition=structuredClone(n.draft);n.published.push({version,definition,digest:createHash('sha256').update(JSON.stringify(definition)).digest('hex'),at:now(),actor,note:b.note});n.status='Published';oldValue='Draft';newValue='Published v'+version;}
 else if(b.action==='archive'||b.action==='restore'){if(!text(b.note,2000)||!b.note.trim())fail('Record a reason.');if((b.action==='archive')===(n.status==='Archived'))fail('Invalid archive transition.');oldValue=n.status;n.status=b.action==='archive'?'Archived':'Draft';newValue=n.status;}
 else {
  if(n.status!=='Draft')fail('Start a new draft before editing. Published versions are immutable.');
  if(b.action==='metadata'){for(const f of ['title','description','kind','frameworks'])if(b[f]!==undefined)n.draft[f]=b[f];}
  else if(b.action==='cell'){const r=n.draft.rows.find(r=>r.id===b.rowId);if(!r)fail('Row not found.');if(b.field?.startsWith('custom.')){const key=b.field.slice(7);if(!n.draft.columns.some(c=>c.id===key)||!text(b.value))fail('Invalid custom column.');r.custom[key]=b.value;}else{if(!editable.includes(b.field))fail('Field is not editable.');r[b.field]=b.value;}}
  else if(b.action==='row'){const r=n.draft.rows.find(r=>r.id===b.rowId);if(!r)fail('Row not found.');for(const key of editable)if(b.values?.[key]!==undefined)r[key]=b.values[key];}
  else if(b.action==='addRow'){n.draft.rows.push(row('row-'+randomUUID(),'New','New template row'));}
  else if(b.action==='deleteRow'||b.action==='restoreRow'){const r=n.draft.rows.find(r=>r.id===b.rowId);if(!r)fail('Row not found.');r.deleted=b.action==='deleteRow';}
  else if(b.action==='column'){if(!text(b.title,80))fail('Column title is required.');n.draft.columns.push({id:'col-'+randomUUID(),title:b.title.trim()});}
  else if(b.action==='restoreVersion'){const v=n.published.find(v=>v.version===b.version);if(!v)fail('Version not found.');n.draft=structuredClone(v.definition);}
  else if(b.action==='undo'){const last=n.undo;if(!last?.before||last.actor.subject!==actor.subject||last.actor.issuer!==actor.issuer||last.afterRevision!==n.revision)fail('No unchanged edit by you is available to undo.');n.draft=structuredClone(last.before);}
  else fail('Unknown template action.');
  validate(n.draft);oldValue=before;newValue=structuredClone(n.draft);
 }
 n.revision++;n.updatedAt=now();
 const event={id:randomUUID(),at:n.updatedAt,actor,action:b.action,rowId:b.rowId||'',field:b.field||'',note:b.note||'',oldValue,newValue,afterRevision:n.revision};
 // History stores only changed fields/rows. Keep one private undo snapshot, not one per edit.
 if(oldValue&&typeof oldValue==='object'&&oldValue.rows){
  const delta=[];
  for(const key of ['title','description','kind','frameworks','columns'])if(JSON.stringify(before[key])!==JSON.stringify(n.draft[key]))delta.push({field:key,oldValue:before[key],newValue:n.draft[key]});
  const ids=new Set([...before.rows,...n.draft.rows].map(r=>r.id));
  for(const id of ids){const a=before.rows.find(r=>r.id===id),z=n.draft.rows.find(r=>r.id===id);if(JSON.stringify(a)!==JSON.stringify(z))delta.push({rowId:id,oldValue:a||null,newValue:z||null});}
  event.oldValue=delta.map(x=>({field:x.field||x.rowId,value:x.oldValue}));event.newValue=delta.map(x=>({field:x.field||x.rowId,value:x.newValue}));
 }
 if(['cell','row','metadata','addRow','deleteRow','restoreRow','column','restoreVersion'].includes(b.action))n.undo={before,actor,afterRevision:n.revision};else n.undo=null;
 n.history.push(event);if(Buffer.byteLength(JSON.stringify(n))>12*1024*1024)fail('Template history reached the storage limit. No history was removed; contact the administrator.');return n;
}
function definition(doc,write){if(write)return doc.draft;return doc.status!=='Archived'?doc.published.at(-1)?.definition:null;}
function summary(doc,write){const d=definition(doc,write);if(!d)return null;return {id:doc.id,title:d.title,kind:d.kind,description:d.description,frameworks:d.frameworks,status:write?doc.status:'Published',version:doc.published.at(-1)?.version||0,revision:doc.revision,rows:d.rows.filter(r=>!r.deleted).length,updatedAt:doc.updatedAt};}
function project(doc,q={},write=true){const d=definition(doc,write);if(!d)fail('Published template not found.');let rows=d.rows.filter(r=>!!r.deleted===!!q.deleted);const specs=[['id','ID'],['description','Description'],['section','Section'],['instructions','Guidance'],['completionRule','Completion rule'],['evidence','Evidence required'],['assessmentMethod','Assessment method'],['passRule','Pass rule'],['frequency','Frequency'],['trigger','Trigger'],['subject','Subject'],['dependencies','Dependencies'],['sourceRefs','Source references'],['anchor','Date anchor'],['offsetDays','Offset days'],['required','Required'],...d.columns.map(c=>['custom.'+c.id,c.title])];
 const val=(r,k)=>k.startsWith('custom.')?r.custom[k.slice(7)]||'':r[k]??'';
 const needle=String(q.search||'').slice(0,1000).toLowerCase();rows=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(needle));
 for(const [k,values]of Object.entries(q.filters||{})){if(!specs.some(s=>s[0]===k)||!Array.isArray(values)||values.some(v=>typeof v!=='string'))fail('Invalid column filter.');rows=rows.filter(r=>values.includes(String(val(r,k))));}
 if(q.sort?.key&&specs.some(s=>s[0]===q.sort.key))rows.sort((a,b)=>String(val(a,q.sort.key)).localeCompare(String(val(b,q.sort.key)),undefined,{numeric:true})*(q.sort.direction===-1?-1:1));
 const count=rows.length,page=Math.max(0,Math.min(10000,Number(q.page)||0));rows=rows.slice(page*100,page*100+100);
 return {template:summary(doc,write),source:d.source,rules:d.rules,columns:specs.map(([key,label])=>({key,label})),rows,count,page,canEdit:write&&doc.status==='Draft',versions:doc.published.map(({version,at,note})=>({version,at,note}))};
}
module.exports={permissions,create,validate,change,definition,summary,project,kinds,editable,safe};
