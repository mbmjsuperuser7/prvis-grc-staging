// Reproducible editor packaging; approved catalogue and workbook bytes are retained.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),file=path.join(root,'app/lib/ccl/approved/soc2.json');
const doc=JSON.parse(fs.readFileSync(file,'utf8'));
const catalogue=doc.html.match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)[1];
const workbook=doc.html.match(/const WORKBOOK=("[A-Za-z0-9+/=]+");/)[1];
let html=doc.html.slice(0,doc.html.indexOf('<script>'));
html=html.replace(/<style id="soc2-editor-style">[\s\S]*?<\/style>/,'');
const css=fs.readFileSync(path.join(root,'app/lib/ccl/soc2/editor.css'),'utf8');
const js=fs.readFileSync(path.join(root,'app/lib/ccl/soc2/editor.js'),'utf8');
new vm.Script(js);
html=html.replace('</head>',`<style id="soc2-editor-style">${css}</style></head>`);
doc.html=html+`<script>const CATALOGUE=${catalogue};\nconst WORKBOOK=${workbook};\n${js}</script></body></html>`;
fs.writeFileSync(file,JSON.stringify(doc));
console.log('SOC 2 editor packaged; catalogue and source workbook retained.');
