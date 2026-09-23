const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ts=require(process.env.TYPESCRIPT_MODULE||'typescript'),root=path.resolve(__dirname,'..');
function harness(){let claims={sub:'staff',iss:'issuer',name:'Administrator',realm_access:{roles:['global_admin']}},failure=false;const collections=new Map();
 const collection=name=>{if(!collections.has(name))collections.set(name,new Map());const docs=collections.get(name);const matches=(d,q)=>Object.entries(q).every(([k,v])=>d[k]===v);return {
 findOne:async q=>structuredClone([...docs.values()].find(d=>matches(d,q))||null),
 find:q=>({sort:()=>({toArray:async()=>structuredClone([...docs.values()].filter(d=>matches(d,q)))})}),
 updateOne:async(q,u,o)=>{if(failure)throw Error('Storage unavailable');if(!docs.has(q._id)&&o?.upsert)docs.set(q._id,{_id:q._id,...structuredClone(u.$setOnInsert)});return {matchedCount:1};},
 insertOne:async d=>{if(failure)throw Error('Storage unavailable');if(docs.has(d._id))throw Error('duplicate');docs.set(d._id,structuredClone(d));},
 replaceOne:async(q,d)=>{if(failure)throw Error('Storage unavailable');const old=docs.get(q._id);if(!old||!matches(old,q))return{matchedCount:0};docs.set(q._id,structuredClone(d));return {matchedCount:1};}};};
 const source=fs.readFileSync(path.join(root,'app/app/api/admin/engagement-templates/route.ts'),'utf8');const m={exports:{}};
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,{exports:m.exports,module:m,Response,Buffer,URL,process:{env:{}},require(n){if(n==='@/lib/session')return{claimsFromCookie:async()=>claims};if(n==='@prvis/db')return{getSystemCollection:async name=>collection(name)};if(n==='@/lib/ccl/approved-response')return{privateHeaders:{'Cache-Control':'private, no-store'}};if(n.startsWith('@/'))return require(path.join(root,'app',n.slice(2)));return require(n);}});
 async function fetch(url,opts={}){const req=new Request(new URL(url,'https://grc.prvis.com'),{method:opts.method||'GET',headers:{origin:'https://grc.prvis.com',...opts.headers},...(opts.body?{body:opts.body}:{})});req.cookies={get:()=>({value:'session'})};req.nextUrl=new URL(req.url);return m.exports[opts.method||'GET'](req);}
 return {fetch,collections,set claims(v){claims=v;},set failure(v){failure=v;}};
}
module.exports={harness};
