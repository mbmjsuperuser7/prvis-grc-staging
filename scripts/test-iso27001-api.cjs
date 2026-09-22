const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ts=require(process.env.TYPESCRIPT_MODULE||'typescript'),root=path.resolve(__dirname,'..');
const model=require(path.join(root,'app/lib/ccl/iso27001/model.cjs')),catalogue=JSON.parse(fs.readFileSync(path.join(root,'app/lib/ccl/approved/iso-27001.json')));
let claims=null,stored=null,reads=0,race=false,unavailable=false;
const col={findOne:async()=>{reads++;return stored&&structuredClone(stored)},insertOne:async d=>{stored=structuredClone(d)},replaceOne:async(filter,next)=>{if(race||stored.revision!==filter.revision)return {matchedCount:0};stored=structuredClone(next);return {matchedCount:1}}};
const source=fs.readFileSync(path.join(root,'app/app/api/admin/ccl/iso-27001/workspace/route.ts'),'utf8');
const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,esModuleInterop:true},reportDiagnostics:true});assert.equal(code.diagnostics.length,0);
const m={exports:{}};
vm.runInNewContext(code.outputText,{module:m,exports:m.exports,Response,Headers,Buffer,URL,structuredClone,process:{env:{}},require(name){if(name==='@/lib/session')return {claimsFromCookie:async()=>claims};if(name==='@prvis/pbac')return {requireStaffAccess:c=>!c?{ok:false,status:401}:c.realm_access?.roles?.includes('global_admin')?{ok:true}:{ok:false,status:403}};if(name==='node:crypto')return require(name);if(name==='@/lib/ccl/iso27001/query.cjs')return require('../app/lib/ccl/iso27001/query.cjs');if(name==='@/lib/ccl/iso27001/commands.cjs')return require('../app/lib/ccl/iso27001/commands.cjs');if(name==='@prvis/db')return {getSystemCollection:async name=>{if(name==='ccl_iso27001_preferences')return {findOne:async()=>null};assert.equal(name,'ccl_iso27001_workspaces');if(unavailable)throw Error('db down');return col}};if(name==='@/lib/ccl/approved-response')return {privateHeaders:{'Cache-Control':'private, no-store','Vary':'Cookie'}};if(name==='@/lib/ccl/approved/iso-27001.json')return catalogue;if(name==='@/lib/ccl/iso27001/model.cjs')return model;throw Error(name);}});
const req=(body,origin='https://grc.prvis.com')=>{const r=new Request('https://grc.prvis.com/api/admin/ccl/iso-27001/workspace',{method:body===undefined?'GET':'POST',headers:{origin,'content-type':'application/json','x-prvis-ccl':'iso27001-editor'},...(body===undefined?{}:{body:JSON.stringify(body)})});r.cookies={get:()=>({value:'mock-verified-cookie'})};return r;};
async function main(){let passed=1;async function status(r,want){assert.equal(r.status,want);passed++;return r;}
  for(const c of [null,{sub:'customer',realm_access:{roles:['org_admin']}},{sub:'auditor',realm_access:{roles:['auditor']}},{realm_access:{roles:['global_admin']}}]){claims=c;await status(await m.exports.GET(req()),c===null?401:403);await status(await m.exports.POST(req({revision:0})),c===null?401:403);}assert.equal(reads,0);passed++;
  claims={sub:'admin',iss:'issuer',name:'Verified administrator',realm_access:{roles:['global_admin']}};
  const get=await status(await m.exports.GET(req()),200);assert(get.headers.get('cache-control').includes('no-store'));passed++;const body=await get.json();assert.equal(body.workspace.tasks.length,157);passed++;
  const change={action:'edit',revision:0,actor:{name:'forged'},changes:[{entity:'tasks',id:stored.tasks[0].id,field:'task',value:'Saved via route'}]};
  await status(await m.exports.POST(req(change,'https://attacker.example')),403);
  await status(await m.exports.POST(req(change)),200);assert.equal(stored.history.at(-1).actor.name,'Verified administrator');passed++;
  await status(await m.exports.POST(req(change)),409);
  race=true;await status(await m.exports.POST(req({...change,revision:1})),409);assert.equal(stored.revision,1);passed++;race=false;
  await status(await m.exports.POST(req({...change,revision:1,changes:[{entity:'tasks',id:stored.tasks[0].id,field:'status',value:'Invented'}]})),400);
  await status(await m.exports.POST(req({...change,revision:1,oversized:'x'.repeat(4*1024*1024)})),413);
  unavailable=true;await status(await m.exports.GET(req()),503);unavailable=false;
  console.log({passed,coverage:'Actual route: staff gate invocation, no database access before authorization, origin checks, actor attribution, optimistic revision and atomic race handling, size bounds, validation and database failure. Verified-session and database dependencies are mocked.'});
}
main().catch(e=>{console.error(e);process.exit(1)});
