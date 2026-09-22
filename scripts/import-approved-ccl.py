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
    workbook = base64.b64decode(json.loads(re.search(r'const WORKBOOK=("[A-Za-z0-9+/=]+");', html)[1]))
    (root / 'ccl' / filename).write_bytes(workbook)
    (target / f'{framework}.json').write_text(json.dumps(dict(html=html,workbookName=filename,sourceCommit=revision), ensure_ascii=False))
    inventory[framework] = dict(sourcePage=page,sourceCommit=revision,sourceHtmlSha256=hashlib.sha256(original.encode()).hexdigest(),workbookName=filename,workbookSha256=hashlib.sha256(workbook).hexdigest())
(target / 'manifest.json').write_text(json.dumps(inventory, indent=2)+'\n')
print(json.dumps(inventory, indent=2))

runpy.run_path(str(Path(__file__).with_name("build-common-ccl.py")))
