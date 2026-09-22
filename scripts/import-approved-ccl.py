"""Import the approved standalone pages without regenerating their catalogue data.

Usage: python scripts/import-approved-ccl.py /path/to/prvis-grc-chatgpt
Source revision: 638e922ed416cb13ffd5e04f11e0d97d5afbe419.
"""
from pathlib import Path
import base64, hashlib, json, re, sys, runpy
refine = runpy.run_path(str(Path(__file__).with_name("refine-ccl-ui.py")))["refine"]

root = Path(__file__).resolve().parent.parent
source = Path(sys.argv[1]).resolve()
target = root / 'app/lib/ccl/approved'
target.mkdir(parents=True, exist_ok=True)
(root / 'ccl').mkdir(exist_ok=True)
revision = '638e922ed416cb13ffd5e04f11e0d97d5afbe419'
inventory = {}
for framework, page, filename in [
    ('iso-27001', 'index.html', 'ISO27001_Task_Catalogue_v3.xlsx'),
    ('gdpr', 'gdpr.html', 'GDPR_Task_Catalogue_v2.xlsx'),
]:
    original = (source / page).read_text()
    html = original.replace('href="index.html', 'href="/admin/ccl/iso-27001').replace('href="gdpr.html', 'href="/admin/ccl/gdpr')
    # Local anchors remain local; existing application navigation uses full URLs.
    html = re.sub(r'<div class="nav-active">(.*?)</div>', r'<a class="nav-active" href="/control-library">\1</a>', html, count=1, flags=re.S)
    html = html.replace('<div class="framework-tree">', '<a href="/admin/ccf/catalog">Source catalogue</a><a href="/admin/product-plan">Product plan</a><div class="framework-tree">', 1)
    html = re.sub(r'<button disabled title="Not connected in this catalogue release">(.*?<span>Overview</span>)</button>', r'<a href="/dashboard">\1</a>', html, count=1)
    html = html.replace('Customer edits save in this browser.', 'Staff preview edits save in this browser.').replace('Saved in this browser · ', 'Staff preview saved in this browser · ')
    html = html.replace('ISO and GDPR execution records are separate until backend integration.', 'Preview records are separate from customer projects and shared catalogue authoring.')
    html = html.replace('For offline cross-page navigation, keep both HTML files in the same folder.', 'Both framework views use the existing staff-protected application routes.')
    html = html.replace('Customer instance subtasks are excluded.', 'Staff catalogue preview; changes here do not update customer projects. Customer instance subtasks are excluded.')
    html = refine(html)
    # Consistent task identifier heading across framework pages and CSV exports.
    html = html.replace("'Task number'", "'ID'").replace("spec('number','Id',", "spec('number','ID',")
    workbook = base64.b64decode(json.loads(re.search(r'const WORKBOOK=("[A-Za-z0-9+/=]+");', html)[1]))
    (root / 'ccl' / filename).write_bytes(workbook)
    (target / f'{framework}.json').write_text(json.dumps(dict(html=html,workbookName=filename,sourceCommit=revision), ensure_ascii=False))
    inventory[framework] = dict(sourcePage=page,sourceCommit=revision,sourceHtmlSha256=hashlib.sha256(original.encode()).hexdigest(),workbookName=filename,workbookSha256=hashlib.sha256(workbook).hexdigest())
(target / 'manifest.json').write_text(json.dumps(inventory, indent=2)+'\n')
print(json.dumps(inventory, indent=2))



# SOC 2 already uses the approved admin shell.
soc2 = source / 'soc2.html'
if soc2.exists():
    html = soc2.read_text()
    workbook = base64.b64decode(json.loads(re.search(r'const WORKBOOK=("[A-Za-z0-9+/=]+");', html)[1]))
    filename = 'SOC2_Task_Catalogue_v1.xlsx'
    (root / 'ccl' / filename).write_bytes(workbook)
    (target / 'soc2.json').write_text(json.dumps(dict(html=html, workbookName=filename, sourceCommit='73751a123b24482169fbef2fc73ccd3bf64aa573'), ensure_ascii=False))
    inventory['soc2'] = dict(sourcePage='soc2.html', sourceCommit='73751a123b24482169fbef2fc73ccd3bf64aa573', sourceHtmlSha256=hashlib.sha256(html.encode()).hexdigest(), workbookName=filename, workbookSha256=hashlib.sha256(workbook).hexdigest())
    (target / 'manifest.json').write_text(json.dumps(inventory, indent=2)+'\n')
    for name in ['iso-27001', 'gdpr']:
        path = target / (name + '.json')
        doc = json.loads(path.read_text())
        doc['html'] = re.sub(r'<button disabled title="Scheduled after GDPR">(.*?)<span>SOC 2<small>Type I &amp; Type II · next</small></span></button>', r'<a href="/admin/ccl/soc2">\1<span>SOC 2<small>Type I &amp; Type II</small></span></a>', doc['html'], flags=re.S)
        path.write_text(json.dumps(doc, ensure_ascii=False))

# Apply the maintained SOC 2 editor after importing the source snapshot.
if (target / 'soc2.json').exists():
    import subprocess
    subprocess.run(['node', str(root / 'scripts/build-soc2-editor.cjs')], check=True)


# Apply the ISO editor after both approved framework shells are available.
if (target / 'iso-27001.json').exists() and (target / 'soc2.json').exists():
    import subprocess
    subprocess.run(['node', str(root / 'scripts/build-iso27001-editor.cjs')], check=True)

# GDPR uses the same server-backed editor style, with its own article model.
if (target / 'gdpr.json').exists() and (target / 'soc2.json').exists():
    import subprocess
    subprocess.run(['node', str(root / 'scripts/build-gdpr-editor.cjs')], check=True)

# Consolidation packages after all framework editors.
runpy.run_path(str(Path(__file__).with_name("build-common-ccl.py")))
