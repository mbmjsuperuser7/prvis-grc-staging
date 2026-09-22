'use strict';
const { randomUUID } = require('node:crypto');
const clone = x => JSON.parse(JSON.stringify(x));
const safe = k => typeof k === 'string' && /^[a-zA-Z0-9_.-]{1,100}$/.test(k) && !['__proto__','prototype','constructor'].includes(k);
const text = (v, max=16000) => typeof v === 'string' && v.length <= max;
const statuses = ['Not started','In progress','Blocked','Implemented'];
const decisions = ['Not assessed','Applicable','Provider operated','Not applicable'];
const categories = ['Cross-framework'];
const taskFields = ['number','task','action','target','result','mappingRationale','type','role','method','evidence','acceptance','applicability','trigger','owner','start','end','status','evidenceNotes','decision','rationale','deleted'];
const requirementFields = ['code','label','role','category','family','group','source','deleted'];
const scopeFields = ['service'];
function fail(message) { throw new Error(message); }
const {approvedSources,sourceKey,digest}=require('./sources.cjs');
const groups=require('./groups.json');
function seed() {
 const sources=approvedSources(),used=new Set(),tasks=[];let uniqueIndex=0;
 const make=(id,title,links,rationale)=>({id,number:id,task:title,action:'',target:'',result:'',type:'Task',role:'',method:'',evidence:'See source task evidence requirements.',acceptance:'Meet every linked source acceptance criterion in its applicable scope. Retain source-specific evidence.',applicability:'Assess each source framework and task scope separately.',trigger:'Use each source task trigger and evidence period.',mappingRationale:rationale,owner:'',start:'',end:'',status:'Not started',evidenceNotes:'',decision:'Not assessed',rationale:'',custom:{},deleted:false,sources:links.map(l=>({framework:l.framework,taskId:l.taskId})),reviewedSources:Object.fromEntries(links.map(l=>[sourceKey(l),sources.find(x=>x.key===sourceKey(l))?.signature])),reviewNote:''});
 for(const g of groups){if(new Set(g.sources.map(x=>x.framework)).size<2)throw Error('Common group needs distinct frameworks.');for(const l of g.sources){const key=sourceKey(l);if(used.has(key)||!sources.some(s=>s.key===key))throw Error('Invalid or duplicate common source: '+key);used.add(key);}tasks.push(make(g.id,g.task,g.sources,g.rationale));}
 for(const source of sources)if(!used.has(source.key)){const t=make('UNIQUE-'+source.framework+'-'+source.taskId,source.task,[source],'No shared implementation mapping has been established with another supported framework.');t.number='UNIQUE-'+String(++uniqueIndex).padStart(3,'0');t.type=source.type;t.role=source.role;t.method=source.method;t.evidence=source.evidence;t.acceptance=source.acceptance;t.applicability=source.applicability;t.trigger=source.trigger;tasks.push(t);}
 for(const t of tasks)t.reviewedDefinition=definition(t);
 return {version:2,revision:0,catalogue:digest({groups,sources:sources.map(s=>[s.key,s.signature])}),tasks,requirements:[],sourceCatalogue:sources,columns:[{id:'notes',title:'Notes',type:'text',description:'',auditor:false,options:[]}],team:[],scope:{service:''},history:[],comments:[]};
}
const definition=t=>digest([t.task,t.action,t.target,t.result,t.acceptance,t.applicability,t.trigger,t.mappingRationale]);
function sourceState(s,t){const linked=t.sources.map(l=>s.sourceCatalogue.find(x=>x.key===sourceKey(l)));return linked.some(x=>!x||x.deleted)?'Source unavailable':(t.reviewedDefinition!==definition(t)||linked.some(x=>t.reviewedSources[x.key]!==x.signature))?'Review required':'Current';}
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
  const refs=new Set();const seen=new Set();
  if(!Array.isArray(s.sourceCatalogue))fail('Source catalogue unavailable.');
  for(const r of s.requirements) {
    if(requirementFields.filter(k=>k!=='deleted').some(k=>!text(r[k]))||!r.code.trim()||!r.label.trim()||typeof r.deleted!=='boolean'||!categories.includes(r.category)) fail('Invalid requirement fields.');
    if(r.source && !/^https?:\/\//i.test(r.source)) fail('Source must be an HTTP or HTTPS URL.');
  }
  if(new Set(s.requirements.map(r=>r.code.trim().toLowerCase())).size!==s.requirements.length) fail('Requirement codes must be unique.');
  if(new Set(s.tasks.map(t=>t.number.trim().toLowerCase())).size!==s.tasks.length) fail('Task numbers must be unique.');
  for(const t of s.tasks) {
    if(taskFields.filter(k=>!['supporting','deleted'].includes(k)).some(k=>!text(t[k]))||!t.number.trim()||!t.task.trim()||typeof t.deleted!=='boolean') fail('Invalid task fields.');
    if(!Array.isArray(t.sources)||!t.sources.length||!t.reviewedSources)fail('Source mappings required.');
    for(const l of t.sources){if(t.superseded)continue;const key=sourceKey(l);if(seen.has(key)||!s.sourceCatalogue.some(x=>x.key===key))fail('Source tasks must appear exactly once.');seen.add(key);}
    if(!statuses.includes(t.status)||!decisions.includes(t.decision)) fail('Invalid status, applicability or category.');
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
  if(!s.scope||!text(s.scope.service))fail('Invalid scope.');
  if(seen.size!==s.sourceCatalogue.length)fail('Every source task must be retained.');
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
    const row=s[entity].find(r=>r.id===id);if(!row)fail('Record not found.');if(row.superseded)fail('Archived source rows are preserved for history and cannot be restored or edited.');if(field==='status'&&value==='Implemented'&&sourceState(s,row)!=='Current')fail('Review changed source tasks before marking this row Implemented.');
    const custom=field.startsWith('custom_');
    if(custom){const key=field.slice(7);if(!safe(key)||!s.columns.some(c=>c.id===key))fail('Unknown custom column.');audit(entity,id,field,row.custom[key]??'',value);row.custom[key]=clone(value);}
    else {if(!(entity==='tasks'?taskFields:requirementFields).includes(field))fail('This field is derived or immutable.');audit(entity,id,field,row[field],value);row[field]=clone(value);
      if(entity==='tasks'&&field==='primary') {const parent=s.requirements.find(r=>r.id===value);if(parent)for(const f of ['category','group']){audit(entity,id,f,row[f],parent[f]);row[f]=parent[f];}}
      if(entity==='requirements'&&['category','group'].includes(field))for(const t of s.tasks.filter(t=>t.primary===id)){audit('tasks',t.id,field,t[field],value);t[field]=value;}
    }
  }
  if(request.action==='reviewSources') {
    const row=s.tasks.find(t=>t.id===request.id);if(!row||row.superseded||!text(request.note,4000)||!request.note.trim())fail('Record why these source outcomes can be combined.');
    if(request.sourceRevision!==digest(s.sourceCatalogue.map(x=>[x.key,x.signature])))fail('Sources changed while reviewing. Reload first.');
    const links=row.sources.map(l=>s.sourceCatalogue.find(x=>x.key===sourceKey(l)));if(links.some(x=>!x||x.deleted))fail('Resolve unavailable source tasks before approving the mapping.');
    const next=Object.fromEntries(links.map(x=>[x.key,x.signature]));audit('tasks',row.id,'reviewedSources',row.reviewedSources,next);audit('tasks',row.id,'reviewNote',row.reviewNote,request.note);row.reviewedSources=next;row.reviewNote=request.note;audit('tasks',row.id,'reviewedDefinition',row.reviewedDefinition,definition(row));row.reviewedDefinition=definition(row);
  } else if(request.action==='edit') {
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
    const b=request.backup;if(!b||b.version!==2||b.catalogue!==s.catalogue)fail('Backup must match this Common controls catalogue.');
    // Restore values, never accept a client-supplied history or authorship.
    if(!Array.isArray(b.tasks)||!Array.isArray(b.requirements)||b.tasks.length!==s.tasks.length||b.requirements.length!==s.requirements.length||new Set(b.tasks.map(t=>t.id)).size!==b.tasks.length||new Set(b.requirements.map(r=>r.id)).size!==b.requirements.length)fail('Backup record set differs.');
    for(const entity of ['columns','team']) {audit(entity,'workspace','definition',s[entity],b[entity]);s[entity]=clone(b[entity]);}
    for(const entity of ['tasks','requirements'])for(const row of b[entity]){
      if(entity==='tasks'&&s.tasks.find(t=>t.id===row.id)?.superseded)continue;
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
const workflow=require('./candidates.cjs');
module.exports={sourceState,seed:()=>workflow.upgrade(seed()),upgrade:workflow.upgrade,validate,apply:(s,r,a)=>r.action?.startsWith('candidate')?workflow.apply(s,r,a,{validate}):apply(s,r,a),taskFields,requirementFields,statuses,decisions,categories};
