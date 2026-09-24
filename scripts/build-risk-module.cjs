const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),base=path.join(root,'app/lib/risk-module');
const model=require(path.join(base,'model.cjs'));
const shell=fs.readFileSync(path.join(base,'shell.html'),'utf8'),source=fs.readFileSync(path.join(base,'editor.js'),'utf8');
const compile=preview=>source.replace('/*PREVIEW*/false',String(preview)).replace('/*MODEL*/',preview?'const api=(()=>{'+fs.readFileSync(path.join(base,'model.cjs'),'utf8')+';return api;})();':'').replace('/*SCHEMA*/{}',JSON.stringify(model.sections)).replace('/*SOURCES*/[]',JSON.stringify(model.sources));
fs.writeFileSync(path.join(base,'page.json'),JSON.stringify({html:shell.replace('/*APP*/',compile(false))}));
if(process.argv.includes('--preview')){const out=path.join(root,'../preview');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'OPEN-RISK-MANAGEMENT.html'),shell.replace('/*APP*/',compile(true)));}
console.log('Risk module built.');
