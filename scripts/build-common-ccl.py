from pathlib import Path
import json,re
r=Path(__file__).resolve().parent.parent
h=json.loads((r/'app/lib/ccl/approved/iso-27001.json').read_text())['html']
h=re.sub(r'<main[\s\S]*?</main>', '<main><div class="heading"><h1>Common tasks and controls</h1></div><section class="common-intro"><h2>Cross-framework consolidation is pending</h2><p>Common tasks and controls will be reviewed once the frameworks are complete.</p><p>No cross-framework equivalence has been approved yet.</p><p><a href="/admin/ccl/iso-27001">ISO27001 CCL</a></p><p><a href="/admin/ccl/gdpr">GDPR CCL</a></p></section></main>',h)
h=re.sub(r'<aside class="context-rail"[\s\S]*?</aside>','',h)
h=re.sub(r'<title>[\s\S]*?</title>','<title>Common tasks and controls — PRVIS</title>',h)
h=h.replace('href="#tab:tasks" aria-current="page"','href="/admin/ccl/iso-27001"')
js="""const theme = light => {document.body.classList.toggle('light',light);document.getElementById('theme').setAttribute('aria-pressed',String(!light));document.getElementById('lightTheme').setAttribute('aria-pressed',String(light));try{localStorage.setItem('prvis-catalogue-theme',light?'light':'dark')}catch{}};
document.getElementById('theme').onclick=()=>theme(false);document.getElementById('lightTheme').onclick=()=>theme(true);try{theme(localStorage.getItem('prvis-catalogue-theme')==='light')}catch{}
"""+(r/'scripts/ccl-ui.js').read_text()
h=re.sub(r'<script>[\s\S]*?</script>',lambda m:'<script>'+js+'</script>',h)
h=h.replace('</style>','main{margin-right:0!important}</style>',1)
(r/'app/lib/ccl/approved/common.json').write_text(json.dumps(dict(html=h,workbookName='',sourceCommit='common-pending'),ensure_ascii=False))
