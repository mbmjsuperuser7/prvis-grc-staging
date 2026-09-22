const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),model=require(path.join(root,'app/lib/ccl/soc2/model.cjs'));
const html=JSON.parse(fs.readFileSync(path.join(root,'app/lib/ccl/approved/soc2.json'))).html;
const catalogue=JSON.parse(html.match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)[1]);
const actor={subject:'staff-1',issuer:'issuer',name:'Vikas'},other={subject:'staff-2',issuer:'issuer',name:'Other administrator'};
let state=model.seed(catalogue),checks=0;
function ok(v,msg){assert(v,msg);checks++;}
function mutate(action,who=actor){state=model.apply(state,{revision:state.revision,...action},who);return state;}
function patch(id,field,value){return {action:'edit',changes:[{entity:'tasks',id,field,value}]};}
const id=state.tasks[0].id;
model.validate(state);ok(state.tasks.length===182&&state.requirements.length===70,'Catalogue coverage');
mutate(patch(id,'task','Revised task title'));
let h=state.history.at(-1);ok(h.actor.subject===actor.subject&&h.oldValue===catalogue.tasks[0].task&&h.newValue==='Revised task title','Server records actor and old/new values');
mutate({action:'restore',historyId:h.id});ok(state.tasks[0].task===catalogue.tasks[0].task&&state.history.length===2,'Restore appends history');
const saved=JSON.stringify(state);assert.throws(()=>model.apply(state,{revision:0,...patch(id,'task','Conflict')},other));ok(JSON.stringify(state)===saved,'Stale revision cannot overwrite');
assert.throws(()=>mutate(patch(id,'id','replacement')));ok(state.tasks[0].id===id,'Stable ID immutable');
assert.throws(()=>mutate(patch(id,'start','2026-02-30')));checks++;
assert.throws(()=>mutate(patch(id,'status','Implemented')));checks++;
mutate({action:'team',member:{id:'vikas',name:'Vikas',role:'GRC lead',subject:actor.subject,issuer:actor.issuer}});
mutate({action:'edit',changes:[['owner','vikas'],['start','2026-09-01'],['end','2026-09-30'],['decision','Applicable'],['rationale','In scope'],['evidenceNotes','Approved evidence'],['status','Implemented']].map(([field,value])=>({entity:'tasks',id,field,value}))});
ok(state.tasks[0].status==='Implemented','Validated atomic multi-field edit');
assert.throws(()=>mutate(patch(id,'primary','missing')));checks++;
const req=state.tasks[0].primary;assert.throws(()=>mutate({action:'edit',changes:[{entity:'requirements',id:req,field:'deleted',value:true}]}));checks++;
mutate(patch(id,'deleted',true));mutate(patch(id,'deleted',false));ok(state.tasks[0].status==='Implemented','Delete and restore retain values');
for(const [type,val] of [['text','Find custom needle'],['number',42],['date','2026-09-22'],['checkbox',true],['person','vikas'],['select','High']]){
  mutate({action:'column',column:{id:type,title:type,type,description:'Test',auditor:type==='text',options:type==='select'?['High','Low']:[]}});
  mutate(patch(id,'custom_'+type,val));ok(state.tasks[0].custom[type]===val,'Typed custom field '+type);
}
assert.throws(()=>mutate(patch(id,'custom_number','wrong')));checks++;
assert.throws(()=>mutate({action:'column',column:{id:'__proto__',title:'bad',type:'text'}}));checks++;
mutate({action:'comment',taskId:id,text:'Private discussion',visibility:'internal',mentions:['vikas']});
mutate({action:'comment',taskId:id,text:'Shared audit discussion',visibility:'auditor',mentions:[]});ok(state.comments.length===2&&state.comments[0].actor.name==='Vikas','Comment provenance');
const backup=JSON.parse(JSON.stringify(state));backup.history=[{actor:{name:'Forged'}}];backup.tasks[0].task='Imported title';mutate({action:'import',backup});ok(!state.history.some(h=>h.actor.name==='Forged')&&state.tasks[0].task==='Imported title','Import records genuine history without accepting forged history');
const jsdom=require(process.env.JSDOM_MODULE||'jsdom');
async function ui(){let server=model.seed(catalogue);server.team=[{id:'vikas',name:'Vikas',role:'GRC',subject:'staff-1',issuer:'issuer'}];let failNext=false;const errors=[];
  const virtualConsole=new jsdom.VirtualConsole();virtualConsole.on('jsdomError',e=>errors.push(e.message));
  const dom=new jsdom.JSDOM(html,{url:'https://grc.prvis.com/admin/ccl/soc2',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole,beforeParse(w){
    w.HTMLElement.prototype.getClientRects=function(){return [{width:1200,height:600}];};
    w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
    w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{};
    w.fetch=async(url,options)=>{if(options?.method==='POST'){if(failNext){failNext=false;return {ok:false,json:async()=>({error:'Conflict: reload latest'})};}try{server=model.apply(server,JSON.parse(options.body),actor);}catch(e){return {ok:false,json:async()=>({error:e.message})};}}return {ok:true,json:async()=>({workspace:JSON.parse(JSON.stringify(server)),actor,permissions:{canEdit:true}})};};
  }});const w=dom.window,d=w.document;const tick=()=>new Promise(r=>setTimeout(r,15));await tick();
  const click=s=>{const e=d.querySelector(s);assert(e,'Missing selector '+s);e.click();};
  const cell=k=>d.querySelector(`td[data-cell="${id}"][data-field="${k}"]`);
  async function edit(k,value){cell(k).click();const el=d.getElementById('cellEditor');assert(el,'Editor missing '+k);el.value=value;el.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await tick();}
  ok(d.querySelectorAll('#rows tr').length===182,'All tasks render');ok(!d.querySelector('.table-x-scroll'),'One native table scrolling container');
  await edit('task','Edited inline');ok(server.tasks[0].task==='Edited inline','Click Enter inline save');
  cell('task').click();d.getElementById('cellEditor').value='Cancelled';d.getElementById('cellEditor').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));ok(server.tasks[0].task==='Edited inline','Escape cancels');
  failNext=true;await edit('task','Must not overwrite');ok(server.tasks[0].task==='Edited inline'&&d.getElementById('cellEditor').value==='Must not overwrite','Conflict retains unsaved input');d.getElementById('cellEditor').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  click('[data-filter="number"]');d.getElementById('filterOp').value='eq';d.getElementById('filterValue').value='Task1';click('#applyFilter');ok(d.querySelectorAll('#rows tr').length===1,'Per-column exact filter');click('#reset');
  click('[data-filter="number"]');ok(!d.getElementById('detail').open&&d.getElementById('columnFilter'),'Column filter is nonmodal');
  d.getElementById('filterSearch').value='Task182';d.getElementById('filterSearch').dispatchEvent(new w.Event('input'));click('#applyValues');ok(d.querySelectorAll('#rows tr').length===1&&d.querySelector('#rows').textContent.includes('Task182'),'Search and checkbox filter updates same table');
  click('[data-filter="number"]');click('#filterAll');click('#filterAll');click('#applyValues');ok(d.querySelector('#rows').textContent.includes('No matching records'),'Empty value selection matches no rows');
  click('[data-filter="number"]');click('#removeFilter');ok(d.querySelectorAll('#rows tr').length===182,'Clear column filter restores rows');
  click('[data-filter="number"]');d.getElementById('filterSearch').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));ok(!d.getElementById('columnFilter')&&d.activeElement.dataset.filter==='number','Escape dismisses and restores header focus');
  ok(d.getElementById('reset').title.includes('Keeps your edits and column layout'),'Reset hover guidance describes preserved data');
  click('#columns');click('#addColumn');d.getElementById('columnTitle').value='Audit note';click('#saveColumn');await tick();const cid=server.columns.at(-1).id;await edit('custom_'+cid,'Hidden field search needle');
  click('#columns');d.querySelector(`[data-key="custom_${cid}"] [data-visible]`).checked=false;click('#saveLayout');d.getElementById('search').value='Hidden field search needle';d.getElementById('search').dispatchEvent(new w.Event('input'));ok(d.querySelectorAll('#rows tr').length===1,'Search includes hidden custom fields');click('#reset');
  const handle=d.querySelector('[data-col="task"] .resize-handle');handle.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));ok(cell('task').style.width==='360px','Keyboard column resizing');
  click('#saveView');d.getElementById('viewName').value='My view';click('#confirmView');ok(d.querySelector('#savedViews').options.length===2,'Save view');
  click(`input[data-select="${id}"]`);click('#bulkEdit');d.querySelector('[data-apply="owner"]').checked=true;d.getElementById('bulk_owner').value='vikas';click('#saveBulk');await tick();ok(server.tasks[0].owner==='vikas','Bulk assignment');
  click(`[data-delete="${id}"]`);click('#confirmDelete');await tick();ok(server.tasks[0].deleted===true&&d.querySelectorAll('#rows tr').length===181,'Delete row');click('#deletedRows');click(`[data-delete="${id}"]`);click('#confirmDelete');await tick();ok(!server.tasks[0].deleted,'Restore deleted row');click('#deletedRows');
  click(`[data-details="${id}"]`);click('[data-panel="history"]');ok(d.querySelector('#historyList').textContent.includes('Edited inline'),'History shows new values');click('#close');
  click(`[data-details="${id}"]`);click('[data-panel="discussion"]');d.getElementById('commentText').value='Internal note';click('#postComment');await tick();ok(server.comments.length===1,'Post internal comment');click('#close');
  click('#auditorPreview');ok(!d.querySelector('td.editable'),'Auditor preview read only');click(`[data-details="${id}"]`);click('[data-panel="discussion"]');ok(!d.getElementById('discussionPanel').textContent.includes('Internal note'),'Auditor preview hides internal comments');ok(!d.querySelector('[data-panel="history"]'),'Auditor preview hides internal history');click('#close');click('#auditorPreview');
  w.location.hash='tab:requirements';await tick();ok(d.querySelectorAll('#rows tr').length===70,'Requirements tab');
  w.location.hash='tab:mappings';await tick();ok(d.querySelectorAll('#rows tr').length===190,'Mappings tab');
  w.location.hash='tab:scope';await tick();ok(!d.getElementById('scopeForm').hidden,'Scope tab');d.getElementById('scope_service').value='Shared service';click('#saveScope');await tick();ok(server.scope.service==='Shared service','Shared scope edit');
  w.location.hash='tab:tasks';await tick();
  ok(d.querySelector('[data-sort="number"]').textContent.trim()==='Id'&&d.querySelector('[data-sort="task"]').textContent.trim()==='Description','Renamed column headings');
  cell('status').click();d.getElementById('cellEditor').value='Blocked';d.getElementById('cellEditor').dispatchEvent(new w.Event('change'));await tick();ok(server.tasks[0].status==='Blocked','Status dropdown saves immediately on change');
  w.fetch=async()=>({ok:false,status:401,json:async()=>({code:'SESSION_REQUIRED',error:'Your session expired. Sign in again.'})});
  await edit('task','Must not save without access');ok(!d.querySelector('td.editable')&&!d.querySelector('[data-delete]')&&d.getElementById('bulkEdit').disabled,'Access rejection locks cell editing and mutations');
  cell('task').click();ok(!d.getElementById('cellEditor')&&server.tasks[0].task==='Edited inline','Read-only cells cannot open editor or save');
  ok(errors.length===0,'No runtime errors: '+errors.join('; '));dom.window.close();
}
ui().then(()=>console.log({passed:checks,coverage:'Server validation and history; real shipped editor DOM interactions with mocked API. Browser visual QA remains separate.'})).catch(e=>{console.error(e);process.exit(1);});
