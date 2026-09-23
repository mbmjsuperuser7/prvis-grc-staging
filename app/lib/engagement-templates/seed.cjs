'use strict';
const {createHash}=require('node:crypto');
const frameworks={'iso-27001':'ISO 27001',soc2:'SOC 2',gdpr:'GDPR'};
const normalizers={'iso-27001':require('../ccl/iso27001/model.cjs'),soc2:require('../ccl/soc2/model.cjs'),gdpr:require('../ccl/gdpr/model.cjs')};
const documents={'iso-27001':require('../ccl/approved/iso-27001.json'),soc2:require('../ccl/approved/soc2.json'),gdpr:require('../ccl/approved/gdpr.json')};
const row=(id,section,description,instructions='',completionRule='',extra={})=>({id,section,description,instructions,completionRule,evidence:'',assessmentMethod:'',passRule:'',frequency:'Once',trigger:'',subject:'Organisation',dependencies:'',sourceRefs:'',anchor:'Engagement start',offsetDays:'',required:true,deleted:false,custom:{},...extra});
const scope=[
 ['business','Business context','Business activities and industry','What does the company do? List activities and industry sectors; identify the person confirming this information.'],
 ['products','Business context','Products and services','What is sold or delivered? Describe each offering and how it is delivered.'],
 ['customers','Business context','Customers and commitments','Who are the customers? Record customer types, markets, contractual security/privacy commitments and source documents.'],
 ['regions','Business context','Operating and customer regions','Where does the company operate, sell, employ staff, host systems and process data? Record these separately.'],
 ['entities','Boundary','Legal entities and locations','Which legal entities, offices and facilities are included? Record explicit exclusions and reasons.'],
 ['people','Boundary','People and responsibilities','Which employees, contractors and teams are included? Who owns decisions, tasks and the engagement?'],
 ['systems','Boundary','Systems, assets and interfaces','List relevant services, applications, infrastructure and connections to excluded environments.'],
 ['data','Boundary','Data and processing','What data is collected, used, stored, shared and deleted? Who is responsible, and where does processing occur?'],
 ['suppliers','Boundary','Suppliers and outsourced activities','Which suppliers support the service? What do they operate and what remains the customer responsibility?'],
 ['obligations','Obligations','Legal and contractual obligations','Record identified obligations and the source supporting each. Unknown applicability remains not assessed.'],
 ['boundary','Decision','Scope statement and exclusions','Write the agreed boundary, interfaces, dependencies and exclusion reasons. Record customer and consultant decisions.'],
 ['applicability','Decision','Requirement and task applicability','Review the selected framework requirements and tasks. Disable only with a reason; show any resulting coverage gap.'],
 ['assessment','Execution','Assessment and evidence rules','For each assessment define method, pass rule and evidence before assessing. No result means Not assessed, never Failed.'],
 ['population','Execution','Subtask populations','Define which people/assets receive subtasks, identifiers, joining/leaving triggers and parent completion rules. No people or assets are prefilled.'],
 ['dates','Execution','Engagement milestones and maintenance period','Agree start, target milestones, assessment windows and future review dates. Record actual agreed dates; do not assume a universal frequency.'],
 ['unknowns','Decision','Unresolved questions and changes','Record open questions, decision owners and dates. Identify what needs reassessment when business context changes.']
].map(([id,section,title,prompt])=>row(id,section,title,prompt,'Answer recorded with its source, or explicitly marked not assessed with a follow-up owner.',{evidence:'Discussion record and supporting references'}));
const milestones=(framework,maintenance)=>{
 const end=framework==='iso-27001'?'Recertification':framework==='soc2'?'Next examination':'Next programme review';
 const steps=maintenance?[
 ['handover','Confirm maintenance scope and dates','Carry forward the agreed scope, outstanding actions and next assessment date.',''],
 ['schedule','Agree the maintenance calendar','Set frequencies and event triggers for the applicable framework tasks. These dates are customer parameters, not assumed framework requirements.','handover'],
 ['operate','Perform scheduled and event-triggered tasks','Create separate occurrences linked to their parent tasks. Preserve previous results and evidence.','schedule'],
 ['changes','Review business and scope changes','Revisit affected applicability, responsibilities and task definitions when changes are recorded.','handover'],
 ['assess','Perform the planned internal assessment','Record findings against source requirements and the agreed assessment method.','schedule'],
 ['actions','Resolve recorded findings','Track corrective tasks and verify the agreed completion criteria.','assess'],
 ['review','Review programme performance','Record decisions, required changes and open actions using the planned management review.','assess'],
 ['prepare','Prepare for '+end.toLowerCase(),'Gather the required period evidence and identify missing records.','operate,actions,review'],
 ['next',end,'Record the assessment outcome and agree the next maintenance project. An external result is entered from evidence, never inferred from task completion.','prepare']
 ]:[
 ['scope','Agree scope','Complete the scoping template with the customer and consultant.',''],
 ['baseline','Curate the framework tasks','Use the customer framework copy. Record applicability decisions and justification.','scope'],
 ['plan','Assign owners and dates','Assign the engagement team, dependencies and completion criteria.','baseline'],
 ['implement','Complete applicable framework tasks','Link each project task to its framework task. People and asset assignments are subtasks.','plan'],
 ['assess','Check completed work','Use defined assessment methods and recorded evidence. Unassessed work stays Not assessed.','implement'],
 ['resolve','Resolve recorded findings','Correct and recheck the specific findings.','assess'],
 ['review','Review readiness with the customer','Review remaining tasks and required records; record decisions.','resolve'],
 ['external',framework==='iso-27001'?'Certification assessment':framework==='soc2'?'SOC 2 examination':'Programme review','Record the actual assessment/review outcome and its evidence.','review'],
 ['handover','Start the maintenance project','Select the maintenance template and agree the next period and owners.','external']
 ];
 const rows=steps.map(([id,title,prompt,deps])=>row(id,maintenance?'Maintenance':'Implementation',title,prompt,'The stated activity is completed and its outcome and supporting evidence are recorded.',{dependencies:deps,evidence:'Activity record and linked framework evidence',frequency:maintenance&&['operate','changes'].includes(id)?'Event':'Once',trigger:maintenance&&id==='operate'?'Agreed task schedule or recorded event':maintenance&&id==='changes'?'Recorded business or scope change':'',anchor:maintenance?'Maintenance start':'Engagement start'}));
 if(framework==='iso-27001'){
  if(maintenance){
   rows.find(r=>r.id==='prepare').dependencies='operate,actions,review,surveillance-2-close';
   for(const year of [1,2]){
    rows.push(row('surveillance-'+year+'-prepare','Surveillance year '+year,'Prepare the year '+year+' surveillance assessment','Agree the assessment date with the certification body. Link the period internal audit, management review, risk review, scheduled tasks and unresolved findings.','The requested period records are available and missing records are explicitly identified.',{anchor:'Year '+year+' surveillance date',dependencies:year===1?'schedule':'surveillance-1-close',evidence:'Assessment plan and linked period evidence'}));
    rows.push(row('surveillance-'+year+'-assessment','Surveillance year '+year,'Record the year '+year+' surveillance outcome','Record the certification body assessment outcome, findings and agreed action deadlines.','The actual assessment report and findings are recorded.',{anchor:'Year '+year+' surveillance date',dependencies:'surveillance-'+year+'-prepare',evidence:'Assessment report'}));
    rows.push(row('surveillance-'+year+'-close','Surveillance year '+year,'Complete year '+year+' surveillance actions','Complete the agreed actions and record their verification. Record no findings only when the report supports it.','Each recorded finding has its required verified resolution.',{anchor:'Year '+year+' action deadline',dependencies:'surveillance-'+year+'-assessment',evidence:'Finding resolutions and verification records'}));
   }
   rows.find(r=>r.id==='next').anchor='Recertification date';
  }else{
   rows.find(r=>r.id==='external').description='Stage 2 certification assessment';
   rows.find(r=>r.id==='external').dependencies='stage-1-actions';
   rows.push(row('stage-1','Certification','Stage 1 assessment','Agree the assessment date and provide the requested scope and documented information.','The actual Stage 1 outcome and findings are recorded.',{dependencies:'review',anchor:'Stage 1 date',evidence:'Stage 1 report'}));
   rows.push(row('stage-1-actions','Certification','Complete Stage 1 actions','Resolve the recorded Stage 1 findings before Stage 2 as agreed with the certification body.','Required actions are complete with their verification records.',{dependencies:'stage-1',anchor:'Stage 2 date',evidence:'Action and verification records'}));
  }
 }
 if(framework==='soc2'){
  rows.push(row('report-period',maintenance?'Examination cycle':'Examination planning','Agree the report type and assessment date or period','Confirm Type I or Type II and the selected categories. Record the Type I date or Type II observation window with the auditor.','The agreed report type, scope and date/window are recorded.',{dependencies:maintenance?'handover':'scope',anchor:'Examination date / period',evidence:'Engagement agreement'}));
  rows.find(r=>r.id===(maintenance?'schedule':'plan')).dependencies+=',report-period';
 }
 return rows;
};
function definitions(framework){
 const labels=frameworks[framework],suffix=framework==='iso-27001'?'ISO':framework.toUpperCase();
 const base=(kind,title,rows,description)=>({id:framework+'-'+kind,title:labels+' · '+title,kind,frameworks:[framework],description,rows,columns:[],source:{framework,version:'admin-template-v1'},rules:{subtasks:'All applicable subtasks must meet their defined completion criteria before the parent is complete.',assessment:'No recorded result = Not assessed. Failed requires a recorded assessment against a defined pass rule.',overdue:'Unfinished task with a due date earlier than now.',progress:'Count each parent framework task once. Subtasks and repeated occurrences never increase the framework denominator.',demo:'Only the selected framework definition is copied; customer records and results remain empty.'}});
 const normalizer=normalizers[framework];
 const doc=documents[framework];
 const catalogue=JSON.parse(doc.html.match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)[1]);
 const baseline=normalizer.seed(catalogue);
 const baselineRows=[...baseline.requirements.map(r=>row('req-'+r.id,'Requirement',r.label,'','',{sourceRefs:r.code||r.id,required:true})),...baseline.tasks.filter(t=>!t.deleted).map(t=>row('task-'+t.id,'Task',t.task,t.primaryRationale||'',t.acceptance||'',{sourceRefs:[t.primary,...(t.supporting||[]).map(x=>x.ref)].join(', '),evidence:t.evidence||'',trigger:t.trigger||'',sourceTask:t.id,sourceNumber:t.number||t.id,type:t.type||'',role:t.role||''}))];
 const b=base('framework','Framework baseline',baselineRows,'Versioned framework requirements and decomposed tasks. Curate a tenant copy; never overwrite it from the master.');
 b.source={framework,version:catalogue.metadata.workbookSha256||doc.sourceCommit||'approved-catalogue',digest:createHash('sha256').update(JSON.stringify(catalogue)).digest('hex')};
 // Immutable source definitions retain original fields and mappings without any staff-entered completion data.
 b.sourceCatalogue=catalogue;
 const additional=framework==='soc2'?[row('soc-report','Framework scope','Report type and Trust Services Categories','Agree Type I or Type II, service boundary, selected categories and assessment date/period.','Decision recorded with supporting engagement agreement.')]:framework==='gdpr'?[row('privacy-role','Framework scope','Processing roles and activities','Identify controller/processor roles for each activity, data subjects, transfers and applicable obligations. Record the basis; do not assume all activities share one role.','Processing context and applicability decisions recorded.')]:[row('isms-boundary','Framework scope','ISMS boundary and Statement of Applicability','Agree ISMS boundary and record Annex A applicability and reasons alongside management-system requirements.','Scope and applicability decisions recorded.')];
 return [base('scoping','Scope & business context',[...structuredClone(scope),...additional],'Guided customer–consultant discussion. All tenant answers begin empty.'),b,base('implementation','Implementation project',milestones(framework,false),'A reusable project path from scoping to the first assessment and handover.'),base('maintenance','Maintenance project',milestones(framework,true),'A project path through the maintenance period to the next assessment. Schedule parameters are completed for each engagement.'),base('subtasks','People & asset subtask definitions',[
 row(suffix+'-training','People','Complete assigned security training','Generate one subtask per applicable employee for the assigned course/version and cycle.','Recorded completion meets the agreed course requirements.',{subject:'Person',frequency:'Event',trigger:'Employee becomes eligible or a new training cycle starts',evidence:'Course completion record',assessmentMethod:'Defined by customer and consultant before use',passRule:'Defined by customer and consultant before use'}),
 row(suffix+'-policy','People','Acknowledge the assigned policy','Generate one subtask per applicable employee and policy version.','Acknowledgement of the assigned version is recorded.',{subject:'Person',frequency:'Event',trigger:'Employee becomes eligible or a new policy version requires acknowledgement',evidence:'Identity, policy version and acknowledgement timestamp'}),
 row(suffix+'-asset','Assets','Verify the required asset configuration','Generate one subtask per applicable asset and configuration requirement.','Recorded assessment satisfies the agreed configuration rule.',{subject:'Asset',frequency:'Event',trigger:'Asset becomes eligible or the agreed reassessment event occurs',evidence:'Asset identity, assessed configuration and result',assessmentMethod:'Defined before assessment',passRule:'Defined before assessment'})
 ],'Reusable generation definitions. Assign a parent framework task and define population and assessment rules in the tenant; no sample people/assets or results are created.')];
}
module.exports={frameworks,definitions,row,ids:Object.keys(frameworks).flatMap(f=>['scoping','framework','implementation','maintenance','subtasks'].map(k=>f+'-'+k))};
