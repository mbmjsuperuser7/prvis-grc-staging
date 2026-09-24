const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),ts=require(require('node:path').join(process.cwd(), 'app/node_modules/typescript'));
function load(file,env,fetch,extra={}){const mod={exports:{}};const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;vm.runInNewContext(js,{exports:mod.exports,module:mod,process:{env},fetch,Response,Request,Headers,URL,Uint8Array,AbortSignal,TextDecoder,require:n=>n==='next/server'?{NextResponse:Response}:extra[n]});return mod.exports;}
function request(path,options={}){const r=new Request('https://grc.prvis.com'+path,options);r.nextUrl=new URL(r.url);return r;}
(async()=>{
 const calls=[];const env={CONNECTOR_BROKER_URL:'http://broker:8098',CONNECTOR_CLIENT_KEY:'server-only-secret',CONNECTOR_PUBLIC_ORIGIN:'https://grc.prvis.com'};
 const {connectorProxy}=load('app/lib/connector-broker.ts',env,async(url,options)=>{calls.push({url:String(url),options});return Response.json({ok:true});});
 assert.equal((await connectorProxy(request('/api/connector-broker/connections',{method:'POST',headers:{origin:'https://evil.test'},body:'{}'}),'/v1/connections')).status,403);assert.equal(calls.length,0);
 assert.equal((await connectorProxy(request('/api/connector-broker/x'),'/v1/../../credentials')).status,404);
 const ok=await connectorProxy(request('/api/connector-broker/connections',{headers:{cookie:'prvis_session=sealed'}}),'/v1/connections');assert.equal(ok.status,200);assert.equal(calls[0].options.headers['x-connector-client-key'],'server-only-secret');assert.equal(calls[0].options.headers.cookie,'prvis_session=sealed');assert.equal(ok.headers.get('cache-control'),'private, no-store');assert(!(await ok.text()).includes('server-only-secret'));
 assert.equal((await connectorProxy(request('/api/connector-broker/connections',{method:'POST',headers:{origin:env.CONNECTOR_PUBLIC_ORIGIN},body:'x'.repeat(65537)}),'/v1/connections')).status,413);
 console.log('Connector proxy boundary checks passed');
})().catch(e=>{console.error(e);process.exit(1)});
