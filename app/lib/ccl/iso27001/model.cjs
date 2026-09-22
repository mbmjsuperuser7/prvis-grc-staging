'use strict';
const { randomUUID } = require('node:crypto');
const clone = x => JSON.parse(JSON.stringify(x));
const safe = k => typeof k === 'string' && /^[a-zA-Z0-9_.-]{1,100}$/.test(k) && !['__proto__','prototype','constructor'].includes(k);
const text = (v, max=16000) => typeof v === 'string' && v.length <= max;
const statuses = ['Not started','In progress','Blocked','Implemented','Completed (legacy)'];
const decisions = ['Not assessed','Applicable','Provider operated','Not applicable'];
const categories = ['Management system','Organizational','People','Physical','Technological'];
const taskFields = ["scope", "responsibility", "boundary", "sourceReview", "framework", "version", "l1", "l1Title", "l2", "l2Title", "control", "controlTitle", "relationship", "family"] .concat(['number','task','primary','primaryRationale','category','group','type','role','method','evidence','acceptance','applicability','trigger','typeI','typeII','supporting','owner','start','end','status','evidenceNotes','decision','rationale','deleted']);
const requirementFields = ["coverageNotes","soaDecision", "soaReason", "soaBasis", "soaImplementation", "soaOwner", "soaReview", "soaEvidence", "soaNotes", "clauseMappings"] .concat(['code','label','role','category','family','group','source','deleted']);
const scopeFields = ['service','report','date','start','end','categories'];
function fail(message) { throw new Error(message); }
function seed(source) {
  const catalogue = require("./seed.cjs")(source);
  return {version:2, revision:0, catalogue:catalogue.metadata.workbookSha256,
    tasks:catalogue.tasks.map(t=>({...clone(t),primaryRationale:t.primaryRationale,owner:'',start:'',end:'',status:'Not started',evidenceNotes:'',decision:'Not assessed',rationale:'',custom:{},deleted:false})),
    requirements:catalogue.requirements.map(r=>({...clone(r),code:r.id,custom:{},deleted:false})),
    columns:[{id:'notes',title:'Notes',type:'text',description:'',auditor:false,options:[]}],team:[],
    scope:{service:'',report:'ISMS',date:'',start:'',end:'',categories:{}},history:[],comments:[]};
}
function validDate(v) { return v === '' || text(v,10) && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v; }
function validate(s) {
  if(!s || s.version!==2 || !Array.isArray(s.tasks) || !Array.isArray(s.requirements) || !Array.isArray(s.columns) || !Array.isArray(s.team)) fail('Invalid workspace.');
  if(s.columns.length>100 || s.team.length>500 || s.tasks.length>3000 || s.requirements.length>500) fail('Workspace limit exceeded.');
  for(const rows of [s.tasks,s.requirements,s.columns,s.team]) if(new Set(rows.map(r=>r.id)).size!==rows.length || rows.some(r=>!safe(r.id))) fail('Record identifiers must be unique.');
  if(new Set(s.columns.map(c=>c.title.trim().toLowerCase())).size!==s.columns.length) fail('Column headings must be unique.');
  for(const c of s.columns) {
    if(!text(c.title,100)||!c.title.trim()||!text(c.description,1000)||!['text','number','date','select','person','checkbox'].includes(c.type)||typeof c.auditor!=='boolean'||!Array.isArray(c.options)||c.options.length>100||c.options.some(x=>!text(x,100)||!x.trim())||new Set(c.options).size!==c.options.length) fail('Invalid custom column.');
    if(c.type==='select'&&!c.options.length) fail('Dropdown columns require options.');
  }
  for(const p of s.team) if(!text(p.name,200)||!p.name.trim()||!text(p.role,200)||!text(p.subject,300)||!text(p.issuer,1000)) fail('Invalid team member.');
  const refs=new Set(s.requirements.filter(r=>!r.deleted).map(r=>r.id));
  for(const r of s.requirements) {
    if(requirementFields.filter(k=>k!=='deleted').some(k=>!text(r[k]))||!r.code.trim()||!r.label.trim()||typeof r.deleted!=='boolean'||!categories.includes(r.category)) fail('Invalid requirement fields.');
    if(r.family==='Annex A'){if(!['Not assessed','Included','Excluded'].includes(r.soaDecision)||!['Not assessed','Not implemented','Partially implemented','Implemented','Not applicable'].includes(r.soaImplementation))fail('Invalid SoA decision.');if(r.soaDecision!=='Not assessed'&&!r.soaReason.trim())fail('Explain inclusion or exclusion.');if((r.soaDecision==='Excluded')!==(r.soaImplementation==='Not applicable'))fail('Excluded controls require Not applicable implementation and vice versa.');if(r.soaImplementation==='Implemented'&&(r.soaDecision!=='Included'||!r.soaEvidence.trim()))fail('Implemented control requires inclusion and evidence.');if(!validDate(r.soaReview)||r.soaOwner&&!s.team.some(p=>p.id===r.soaOwner))fail('Invalid SoA owner or review date.');}
    if(r.source && !/^https?:\/\//i.test(r.source)) fail('Source must be an HTTP or HTTPS URL.');
  }
  if(new Set(s.requirements.map(r=>r.code.trim().toLowerCase())).size!==s.requirements.length) fail('Requirement codes must be unique.');
  if(new Set(s.tasks.map(t=>t.number.trim().toLowerCase())).size!==s.tasks.length) fail('Task numbers must be unique.');
  for(const t of s.tasks) {
    if(taskFields.filter(k=>!['supporting','deleted'].includes(k)).some(k=>!text(t[k]))||!t.number.trim()||!t.task.trim()||typeof t.deleted!=='boolean') fail('Invalid task fields.');
    if(!t.deleted && !refs.has(t.primary)) fail('Choose an active primary requirement. Remove or remap its tasks before deleting a requirement.');
    if(!Array.isArray(t.supporting)||t.supporting.length>100||t.supporting.some(m=>!m||!text(m.ref)||!text(m.rationale)||!m.rationale.trim()||!t.deleted&&!refs.has(m.ref)||m.ref===t.primary)||new Set(t.supporting.map(m=>m.ref)).size!==t.supporting.length) fail('Supporting mappings need distinct requirements and a rationale.');
    if(!statuses.includes(t.status)||!decisions.includes(t.decision)||!categories.includes(t.category)) fail('Invalid status, applicability or category.');
    if(s.requirements.find(r=>r.id===t.primary)?.family==='Management system'&&t.decision==='Not applicable')fail('Clause 4–10 obligations cannot be excluded.');
    if(t.owner&&!s.team.some(p=>p.id===t.owner)) fail('Choose an existing team member.');
    if(!validDate(t.start)||!validDate(t.end)||t.start&&t.end&&t.end<t.start) fail('End date must be on or after a valid start date.');
    if(t.decision!=='Not assessed'&&!t.rationale.trim()) fail('An applicability decision requires a rationale.');
    if(t.status==='Implemented'&&(!t.owner||!t.start||!t.end||!t.evidenceNotes.trim()||!['Applicable','Provider operated'].includes(t.decision))) fail('Implemented needs an owner, dates, evidence and an applicable decision.');
  }
  for(const t of [...s.tasks,...s.requirements]) {
    if(!t.custom||typeof t.custom!=='object'||Array.isArray(t.custom)) fail('Invalid custom values.');
    for(const [key,v] of Object.entries(t.custom)) {
      const c=s.columns.find(c=>c.id===key);if(!c||!safe(key))fail('Unknown custom field.');
      if(v===''||v===null)continue;
      if(c.type==='number' ? typeof v!=='number'||!Number.isFinite(v) : c.type==='checkbox' ? typeof v!=='boolean' : !text(v)) fail('Invalid '+c.title+' value.');
      if(c.type==='date'&&!validDate(v)||c.type==='select'&&!c.options.includes(v)||c.type==='person'&&!s.team.some(p=>p.id===v)) fail('Invalid '+c.title+' value.');
    }
  }
  if(!s.scope||scopeFields.filter(k=>k!=='categories').some(k=>!text(s.scope[k]))||!['ISMS'].includes(s.scope.report)||!validDate(s.scope.date)||!validDate(s.scope.start)||!validDate(s.scope.end)||s.scope.start&&s.scope.end&&s.scope.end<s.scope.start) fail('Invalid scope or review dates.');
  if(s.scope.categories?.['Management system']==='Out of scope')fail('Management-system clauses cannot be scoped out.');
  if(!s.scope.categories||Object.entries(s.scope.categories).some(([k,v])=>!categories.includes(k)||!['Not assessed','In scope','Out of scope'].includes(v)))fail('Invalid scope categories.');
}
function apply(current, request, actor) {
  if(!Number.isInteger(request.revision)||request.revision!==current.revision) fail('Conflict: reload the latest workspace before saving.');
  const s=clone(current), changes=[], at=new Date().toISOString(), batch=randomUUID();
  function audit(entity,id,field,oldValue,newValue) {
    if(JSON.stringify(oldValue)===JSON.stringify(newValue))return;
    changes.push({id:randomUUID(),batch,at,actor:clone(actor),entity,recordId:id,field,oldValue:oldValue??null,newValue:newValue??null});
  }
  function set(entity,id,field,value) {
    if(!safe(field))fail('Invalid field.');
    if(entity==='scope') {if(!scopeFields.includes(field))fail('Unknown scope field.');audit(entity,'scope',field,s.scope[field],value);s.scope[field]=clone(value);return;}
    if(!['tasks','requirements'].includes(entity)) fail('Unknown record type.');
    const row=s[entity].find(r=>r.id===id);if(!row)fail('Record not found.');
    const custom=field.startsWith('custom_');
    if(custom){const key=field.slice(7);if(!safe(key)||!s.columns.some(c=>c.id===key))fail('Unknown custom column.');audit(entity,id,field,row.custom[key]??'',value);row.custom[key]=clone(value);}
    else {if(!(entity==='tasks'?taskFields:requirementFields).includes(field))fail('This field is derived or immutable.');audit(entity,id,field,row[field],value);row[field]=clone(value);
      if(entity==='tasks'&&field==='primary') {const parent=s.requirements.find(r=>r.id===value);if(parent)for(const f of ['category','group']){audit(entity,id,f,row[f],parent[f]);row[f]=parent[f];}}
      if(entity==='requirements'&&['category','group'].includes(field))for(const t of s.tasks.filter(t=>t.primary===id)){audit('tasks',t.id,field,t[field],value);t[field]=value;}
    }
  }
  if(request.action==='edit') {
    if(!Array.isArray(request.changes)||!request.changes.length||request.changes.length>1000)fail('Choose 1–1000 changes.');
    for(const p of request.changes)set(p.entity,p.id,p.field,p.value);
  } else if(request.action==='restore') {
    const h=s.history.find(h=>h.id===request.historyId);if(!h||!['tasks','requirements','scope'].includes(h.entity))fail('This history entry cannot be restored directly.');
    set(h.entity,h.recordId,h.field,h.oldValue);
  } else if(request.action==='column') {
    const c=request.column;if(!c||!safe(c.id))fail('Invalid column.');
    const old=s.columns.find(x=>x.id===c.id);if(old&&c.type!==old.type)fail('Create a new column to change its type.');
    const next={id:c.id,title:c.title,type:c.type,description:c.description||'',auditor:!!c.auditor,options:c.options||[]};
    audit('columns',c.id,'definition',old||null,next);if(old)s.columns[s.columns.indexOf(old)]=next;else s.columns.push(next);
  } else if(request.action==='team') {
    const p=request.member;if(!p||!safe(p.id))fail('Invalid member.');
    const old=s.team.find(x=>x.id===p.id),next={id:p.id,name:p.name,role:p.role||'',subject:p.subject||'',issuer:p.issuer||''};
    audit('team',p.id,'member',old||null,next);if(old)s.team[s.team.indexOf(old)]=next;else s.team.push(next);
  } else if(request.action==='comment') {
    if(!s.tasks.some(t=>t.id===request.taskId)||!text(request.text,8000)||!request.text.trim()||!['internal','auditor'].includes(request.visibility)||!Array.isArray(request.mentions)||request.mentions.some(id=>!s.team.some(p=>p.id===id)))fail('Invalid comment.');
    const c={id:randomUUID(),taskId:request.taskId,text:request.text.trim(),visibility:request.visibility,mentions:[...new Set(request.mentions)],at,actor:clone(actor)};
    s.comments.push(c);audit('comments',c.id,'comment',null,c);
  } else if(request.action==='import') {
    const b=request.backup;if(!b||b.version!==2||b.catalogue!==s.catalogue)fail('Backup must match this ISO 27001 catalogue.');
    // Restore values, never accept a client-supplied history or authorship.
    if(!Array.isArray(b.tasks)||!Array.isArray(b.requirements)||b.tasks.length!==s.tasks.length||b.requirements.length!==s.requirements.length||new Set(b.tasks.map(t=>t.id)).size!==b.tasks.length||new Set(b.requirements.map(r=>r.id)).size!==b.requirements.length)fail('Backup record set differs.');
    for(const entity of ['columns','team']) {audit(entity,'workspace','definition',s[entity],b[entity]);s[entity]=clone(b[entity]);}
    for(const entity of ['tasks','requirements'])for(const row of b[entity]){
      const old=s[entity].find(r=>r.id===row.id);if(!old)fail('Unknown backup record.');
      for(const f of entity==='tasks'?taskFields:requirementFields)set(entity,row.id,f,row[f]);
      {for(const c of s.columns)set(entity,row.id,'custom_'+c.id,row.custom?.[c.id]??'');for(const k of Object.keys(old.custom))if(!s.columns.some(c=>c.id===k))delete old.custom[k];}
    }
    for(const f of scopeFields)set('scope','scope',f,b.scope[f]);
  } else fail('Unknown operation.');
  validate(s);
  s.history.push(...changes);s.revision=current.revision+1;
  if(Buffer.byteLength(JSON.stringify(s))>12*1024*1024)fail('Workspace history capacity reached. Contact your administrator; nothing was discarded.');
  return s;
}
module.exports={seed,validate,apply,taskFields,requirementFields,statuses,decisions,categories};
