'use strict';
const {createHash}=require('node:crypto');
const frameworks=[{id:'iso-27001',label:'ISO 27001',module:'iso27001'},{id:'soc2',label:'SOC 2',module:'soc2'},{id:'gdpr',label:'GDPR',module:'gdpr'}];
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const sourceKey=s=>s.framework+':'+s.taskId;
// Explicit imports keep Next standalone output tracing deterministic.
const documents={'iso-27001':require('../approved/iso-27001.json'),soc2:require('../approved/soc2.json'),gdpr:require('../approved/gdpr.json')};
const models={iso27001:require('../iso27001/model.cjs'),soc2:require('../soc2/model.cjs'),gdpr:require('../gdpr/model.cjs')};
function catalogue(id){const doc=documents[id];return JSON.parse(doc.html.match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)[1]);}
function normalise(f,workspace){return workspace.tasks.map(t=>{
 const ref=id=>workspace.requirements.find(r=>r.id===id)?.code||id;
 const s={framework:f.id,frameworkLabel:f.label,taskId:t.id,number:t.number,task:t.task,deleted:!!t.deleted,type:t.type,role:t.role,method:t.method,evidence:t.evidence,acceptance:t.acceptance,applicability:t.applicability,trigger:t.trigger,boundary:t.boundary||'',scope:t.scope||'',primary:ref(t.primary),requirementDetails:[t.primary,...t.supporting.map(m=>m.ref)].map(id=>{const r=workspace.requirements.find(r=>r.id===id);return r?{code:r.code,label:r.label,category:r.category,family:r.family,group:r.group,source:r.source}: {code:id,label:'Source requirement unavailable'};}),primaryRationale:t.primaryRationale,supporting:t.supporting.map(m=>({ref:ref(m.ref),rationale:m.rationale})),typeI:t.typeI||'',typeII:t.typeII||'',sourceReview:t.sourceReview||''};
 return {...s,key:sourceKey(s),signature:digest(s),url:'/admin/ccl/'+f.id+'#task:'+encodeURIComponent(t.id)};
});}
function approvedSources(){return frameworks.flatMap(f=>normalise(f,models[f.module].seed(catalogue(f.id))));}
async function currentSources(getCollection){const batches=await Promise.all(frameworks.map(async f=>{const col=await getCollection('ccl_'+f.module+'_workspaces');const doc=await col.findOne({_id:f.module+'-staff-catalogue-v2'});return normalise(f,doc||models[f.module].seed(catalogue(f.id)));}));return batches.flat();}
module.exports={frameworks,digest,sourceKey,approvedSources,currentSources};
