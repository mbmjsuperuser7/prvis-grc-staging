'use strict';
const {randomUUID}=require('node:crypto');
const {rows,specs}=require('./query.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
function inputValue(c,v){if(c.type==='checkbox'){if(!['',true,false,'true','false'].includes(v))throw Error('Invalid checkbox value.');return v===''?'':v===true||v==='true';}if(c.type==='number')return v===''?'':Number(v);return v;}
function command(s,r,actor){
 if(!r||typeof r!=='object')throw Error('Invalid command.');
 if(r.action==='cell'){
  const row=rows(s,r.tab).find(x=>x.key===r.key),c=specs(s,r.tab).find(c=>c.key===r.field);if(!row||!c||c.type==='derived')throw Error('Field cannot be edited.');const v=inputValue(c,r.value);let changes;
  if(row.entity!=='mapping')changes=[{entity:row.entity,id:row.id,field:c.key,value:v}];
  else{const t=s.tasks.find(t=>t.id===row.id);if(['number','task'].includes(c.key)||c.key.startsWith('custom_'))changes=[{entity:'tasks',id:t.id,field:c.key,value:v}];
   else if(c.key==='relationship'){if(row.index<0)throw Error('Promote a supporting mapping instead.');if(v!=='Primary')throw Error('Choose Primary to promote this mapping.');const supporting=t.supporting.filter((_,i)=>i!==row.index);supporting.push({ref:t.primary,rationale:t.primaryRationale});changes=[{entity:'tasks',id:t.id,field:'primary',value:t.supporting[row.index].ref},{entity:'tasks',id:t.id,field:'primaryRationale',value:t.supporting[row.index].rationale},{entity:'tasks',id:t.id,field:'supporting',value:supporting}];}
   else if(row.index<0)changes=[{entity:'tasks',id:t.id,field:c.key==='ref'?'primary':'primaryRationale',value:v}];
   else{const supporting=clone(t.supporting);supporting[row.index][c.key==='ref'?'ref':'rationale']=v;changes=[{entity:'tasks',id:t.id,field:'supporting',value:supporting}];}}
  return {...r,action:'edit',changes};
 }
 if(r.action==='deleteRows'){
  if(!Array.isArray(r.keys)||!r.keys.length||r.keys.length>3000)throw Error('Select rows.');const rs=rows(s,r.tab).filter(x=>r.keys.includes(x.key));if(rs.length!==new Set(r.keys).size)throw Error('Unknown row.');const changes=[],byTask=new Map();for(const row of rs){if(row.entity==='mapping'&&row.index>=0&&!r.restore){if(!byTask.has(row.id))byTask.set(row.id,new Set());byTask.get(row.id).add(row.index);}else if(!changes.some(c=>c.id===row.id))changes.push({entity:row.entity==='mapping'?'tasks':row.entity,id:row.id,field:'deleted',value:!r.restore});}for(const [id,indices]of byTask)changes.push({entity:'tasks',id,field:'supporting',value:s.tasks.find(t=>t.id===id).supporting.filter((_,i)=>!indices.has(i))});return {...r,action:'edit',changes};
 }
 if(r.action==='bulk'){
  if(!Array.isArray(r.keys)||!Array.isArray(r.fields)||r.keys.length>3000||r.fields.length>10)throw Error('Invalid bulk edit.');const ids=[...new Set(rows(s,r.tab).filter(x=>r.keys.includes(x.key)&&x.entity!=='requirements').map(x=>x.id))];return{...r,action:'edit',changes:ids.flatMap(id=>r.fields.map(f=>{if(!['owner','status','start','end','decision','rationale','evidenceNotes'].includes(f.field))throw Error('Invalid bulk field.');return{entity:'tasks',id,field:f.field,value:f.value};}))};
 }
 if(r.action==='undo'){
  const batch=s.history.filter(h=>h.batch===r.batch);if(!batch.length||batch.some(h=>h.actor.subject!==actor.subject||h.actor.issuer!==actor.issuer||!['tasks','requirements','scope'].includes(h.entity)))throw Error('This change cannot be undone.');
  const last=s.history.findLastIndex(h=>h.batch===r.batch);if(s.history.slice(last+1).some(h=>batch.some(b=>b.entity===h.entity&&b.recordId===h.recordId&&b.field===h.field)))throw Error('A later change affects these fields. Review history before restoring.');
  return{...r,action:'edit',changes:batch.slice().reverse().map(h=>({entity:h.entity,id:h.recordId,field:h.field,value:h.oldValue}))};
 }
 if(r.action==='column'){return{...r,column:{...r.column,id:r.column.id||'field_'+randomUUID().replaceAll('-',''),options:typeof r.column.options==='string'?r.column.options.split('\n').map(x=>x.trim()).filter(Boolean):r.column.options}};}
 if(r.action==='team'){const old=s.team.find(p=>p.id===r.member.id);return{...r,member:{...r.member,id:old?.id||r.member.id||'person_'+randomUUID().replaceAll('-',''),subject:r.self?actor.subject:old?.subject||'',issuer:r.self?actor.issuer:old?.issuer||''}};}
 if(r.action==='importText')return{...r,action:'import',backup:migrate(s,JSON.parse(r.text))};
 if(r.action==='teamImport'){
  const data=JSON.parse(r.text);if(!Array.isArray(data.members)||data.members.length>500)throw Error('Expected up to 500 members.');const backup=clone(s);for(const p of data.members){const m={id:p.id||'person_'+randomUUID().replaceAll('-',''),name:p.name,role:p.role||'',subject:p.subject||'',issuer:p.issuer||''};const i=backup.team.findIndex(x=>x.id===m.id);if(i<0)backup.team.push(m);else backup.team[i]=m;}return{...r,action:'import',backup};
 }
 if(r.action==='edit')return{...r,changes:r.changes?.map(p=>{const c=p.entity==='scope'?null:specs(s,p.entity==='requirements'?'requirements':'tasks').find(c=>c.key===p.field);return{...p,value:c?inputValue(c,p.value):p.value};})};
 return r;
}
function migrate(s,b){
 if(b.version!==1)return b;
 if(![s.catalogue,s.previousCatalogue].includes(b.catalogue)||typeof b.project!=='string'||!Array.isArray(b.team)||!Array.isArray(b.columns)||!b.records||typeof b.records!=='object'||Array.isArray(b.records))throw Error('Backup belongs to another catalogue or has an invalid format.');
 const known=new Set([...s.tasks,...s.retiredTasks].map(t=>t.id));
 if(Object.keys(b.records).some(id=>!known.has(id))||Object.keys(b.applicability||{}).some(id=>!known.has(id)))throw Error('Backup contains unknown task records.');
 const next=clone(s);next.scope.project=b.project;
 next.team=b.team.map(p=>({id:p.id,name:p.name,role:p.role||'',subject:'',issuer:''}));
 next.columns=b.columns.map(c=>({id:c.id,title:c.title,type:'text',description:'',auditor:false,options:[]}));
 next.legacyArchive={notice:'Unverified historical browser backup. Split task records are retained here, never assigned to replacement tasks. Historical authorship is not verified.',backup:clone(b)};
 for(const t of next.tasks){const r=b.records[t.id],a=b.applicability?.[t.id];t.custom={};
  if(r){if(!['Not started','In progress','Blocked','Completed'].includes(r.status)||!r.notes)throw Error('Invalid previous task record.');Object.assign(t,{owner:r.owner||'',start:r.start||'',end:r.end||'',status:r.status==='Completed'?'In progress':r.status,evidenceNotes:[r.evidence,r.support,r.contribution,r.verification,r.status==='Completed'?'Previous browser status: Completed. Reassess completion evidence before marking Implemented.':''].filter(Boolean).join('\n'),custom:clone(r.notes)});}
  if(a)Object.assign(t,{decision:a.decision,rationale:a.reason,review:a.review||''});
 }
 for(const r of next.requirements)r.custom={};return next;
}
module.exports={command};
