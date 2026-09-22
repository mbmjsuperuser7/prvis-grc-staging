from pathlib import Path
import re

def refine(html):
    root=Path(__file__).resolve().parent
    html=re.sub(r'<button disabled title="Not connected in this catalogue release">.*?</button>', '', html, flags=re.S)
    extras='<a href="/admin/ccf/catalog">Source catalogue</a><a href="/admin/product-plan">Product plan</a>'
    html=html.replace(extras,'')
    start=html.index('<a class="nav-active" href="/control-library">')
    end=html.index('<div class="sidebar-footer">',start)
    block=html[start:end]
    tree=block[block.index('<div class="framework-tree">'):]
    html=html[:start]+'<details class="library-tree" open><summary>Control Library</summary><a href="/control-library">Common tasks and controls</a>'+tree+'</details>'+extras+html[end:]
    html=re.sub(r'(</svg>)(Dark|Light)(</button>)',r'\1\3',html)
    html=html.replace('</style>',(root/'ccl-ui.css').read_text()+'</style>',1)
    html=html.replace('</script>',(root/'ccl-ui.js').read_text()+'</script>',1)
    if "'Requirements','Type'" in html:
        html=html.replace("'Requirements','Type'","'Requirements','Mapping relationship','Type'")
        old="${t.control?CATALOGUE.controlMappings.filter(m=>m[0]===t.control).map(m=>`<div>${tag('requirement',m[1],m[1]+' · '+m[2])}<small class=\"secondary\">${esc(m[3])}</small></div>`).join(''):tag('requirement',t.l2,t.l2+' · '+t.l2Title)}</td><td>${displayType(t)}"
        new="${t.control?CATALOGUE.controlMappings.filter(m=>m[0]===t.control).map(m=>`<div>${tag('requirement',m[1],m[1]+' · '+m[2])}</div>`).join(''):tag('requirement',t.l2,t.l2+' · '+t.l2Title)}</td><td>${t.control?CATALOGUE.controlMappings.filter(m=>m[0]===t.control).map(m=>`<div title=\"${esc(m[4])}\">${esc(m[1])} · ${esc(m[3])}</div>`).join(''):'Direct requirement'}</td><td>${displayType(t)}"
        assert old in html
        html=html.replace(old,new).replace('${13+state.columns.length}','${14+state.columns.length}')
    return html.replace('/control-library', '/admin/ccl/common')
