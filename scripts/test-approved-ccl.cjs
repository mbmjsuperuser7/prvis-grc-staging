const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const ts = require(path.join(root, 'app/node_modules/typescript'));
const cache = new Map();
let claims = null, payloadLoads = 0, passed = 0;
const check = (value, message) => { assert(value, message); passed++; };
function load(file) {
  if (cache.has(file)) return cache.get(file);
  if (file.endsWith('.json')) { payloadLoads++; return JSON.parse(fs.readFileSync(file)); }
  const source = fs.readFileSync(file, 'utf8');
  const result = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX }, reportDiagnostics: true });
  assert(!result.diagnostics?.some(d => d.category === ts.DiagnosticCategory.Error), 'Syntax: ' + file);
  const module = { exports: {} };
  const requireLocal = name => {
    if (name === '@/lib/session') return { claimsFromCookie: async () => claims };
    if (name === '@prvis/pbac') return load(path.join(root, 'app/packages/pbac/staff-access.ts'));
    if (name.startsWith('@/')) return load(path.join(root, 'app', name.slice(2) + '.ts'));
    if (name.startsWith('.')) { const resolved = path.resolve(path.dirname(file), name); return load(path.extname(resolved) ? resolved : resolved + '.ts'); }
    return require(name);
  };
  vm.runInNewContext(result.outputText, { module, exports: module.exports, require: requireLocal, Response, Headers, Buffer, console, URL, process: { env: {} } }, { filename: file });
  cache.set(file, module.exports); return module.exports;
}
async function main() {
  const { serveApprovedCatalogue } = load(path.join(root, 'app/lib/ccl/serve-approved.ts'));
  const { catalogueResponse } = load(path.join(root, 'app/lib/ccl/approved-response.ts'));
  const request = suffix => ({ nextUrl: new URL('https://grc.prvis.com/admin/ccl/gdpr' + suffix), cookies: { get: () => undefined } });
  for (const identity of [null, { sub: 'customer', realm_access: { roles: ['org_admin'] } }, { sub: 'consultant', realm_access: { roles: ['consultant'] } }, { realm_access: { roles: ['global_admin'] } }]) {
    claims = identity;
    const document = await serveApprovedCatalogue(request(''), 'gdpr');
    if (identity === null) {
      check(document.status === 303 && new URL(document.headers.get('Location')).origin === 'https://login.prvis.com', 'invalid session redirects to central login');
      check(document.headers.get('Set-Cookie').includes('Max-Age=0'), 'invalid cookie cleared before login');
      check(new URL(document.headers.get('Location')).searchParams.get('callbackUrl') === 'https://grc.prvis.com/admin/ccl/gdpr', 'login returns to requested admin page');
    } else {
      check(document.status === 403 && !document.headers.has('Location'), 'insufficient role does not redirect to login');
      check((await document.text()).includes('global_admin staff role'), 'denial explains required role');
    }
    const workbook = await serveApprovedCatalogue(request('?download=workbook'), 'gdpr');
    check([401, 403].includes(workbook.status), 'denied workbook');
  }
  check(payloadLoads === 0, 'catalogue is loaded only after staff authorization');
  claims = { sub: 'staff-1', iss: 'test-issuer', name: '<img src=x onerror=alert(1)>', realm_access: { roles: ['global_admin'] } };
  for (const framework of ['iso-27001', 'gdpr', 'soc2']) {
    const asset = JSON.parse(fs.readFileSync(path.join(root, `app/lib/ccl/approved/${framework}.json`)));
    const response = await serveApprovedCatalogue(request(''), framework), html = await response.text();
    check(response.status === 200, 'authorized document ' + framework);
    check(response.headers.get('Cache-Control').includes('no-store') && response.headers.get('Vary') === 'Cookie', 'private caching');
    check(response.headers.get('Content-Type').startsWith('text/html'), 'complete HTML response');
    check(html.startsWith('<!doctype html>') && !html.includes('<iframe'), 'direct page integration');
    check(html.includes('&lt;img src=x onerror=alert(1)&gt;') && !html.includes('<img src=x onerror=alert(1)>'), 'identity escaped');
    check(html.includes('href="/admin/ccl/common"') && html.includes('href="/admin/ccf/catalog"') && html.includes('href="/admin/product-plan"'), 'application navigation wired');
    check(!/href="(?:index|gdpr)\.html/.test(html), 'no offline navigation URLs');
    const other = await catalogueResponse(asset, framework, { sub: 'staff-2', iss: 'test-issuer' }).text();
    if (framework === 'soc2') {
      check(!html.includes('localStorage') && !html.includes('const WORKBOOK='), 'SOC 2 data and persistence stay on server');
      check(response.headers.get('Content-Security-Policy').includes('script-src-attr'), 'SOC 2 script execution restricted');
    } else {
      const key = text => text.match(/const STORE=([^;]+);/)[1];
      check(key(html) !== key(other) && key(html).includes('prvis-ccl-preview:'), 'staff preview storage isolated');
      check(!key(html).includes('staff-1'), 'storage identity hashed');
    }
    const downloaded = await serveApprovedCatalogue(request('?download=workbook'), framework);
    check(downloaded.status === 200 && downloaded.headers.get('Content-Disposition').includes(asset.workbookName), 'workbook attachment');
    check(Buffer.from(await downloaded.arrayBuffer()).equals(fs.readFileSync(path.join(root, 'ccl', asset.workbookName))), 'download byte identity');
    const script = html.match(/<script>([\s\S]*)<\/script>/)[1]; new vm.Script(script); passed++;
    const catalogue = JSON.parse((framework === 'soc2' ? asset.html : script).match(/const CATALOGUE=([\s\S]*?);\s*const WORKBOOK=/)[1]);
    check(catalogue.tasks.length === (framework === 'soc2' ? 182 : framework === 'gdpr' ? 156 : 157), 'approved task count');
    if (framework === 'gdpr') {
      check(catalogue.tasks.every((t, i) => t.number === 'Task' + (i + 1)), 'GDPR local numbering');
      check(catalogue.tasks[0].primaryRefs[0] === '2' && catalogue.tasks[1].primaryRefs[0] === '3', 'GDPR split preserved');
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'app/lib/ccl/approved/manifest.json')))[framework];
    check(crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'ccl', asset.workbookName))).digest('hex') === manifest.workbookSha256, 'workbook provenance');
    const routeFile = path.join(root, `app/app/admin/ccl/${framework}/route.ts`);
    check(!fs.existsSync(path.join(root, `app/app/admin/ccl/${framework}/page.tsx`)), 'no page/route collision');
    const route = load(routeFile); check((await route.GET(request(''))).status === 200, 'actual route handler delegates correctly');
  }
  for (const file of ['app/app/control-library/_Client.tsx', 'app/lib/ccl/approved-frameworks.ts', 'app/app/admin/ccf/catalog/catalog.tsx']) {
    const out = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX }, reportDiagnostics: true });
    check(!out.diagnostics?.some(d => d.category === ts.DiagnosticCategory.Error), 'integration syntax ' + file);
  }
  const library = fs.readFileSync(path.join(root, 'app/app/control-library/_Client.tsx'), 'utf8');
  check(library.includes('Open task catalogue') && library.includes('Download Excel') && library.includes('Object.entries(approvedFrameworks)'), 'library discovery and downloads');
  check(library.includes('href={`/frameworks/'), 'source inventories retained');
  const common = load(path.join(root, 'app/app/admin/ccl/common/route.ts'));
  claims = null;
  check((await common.GET(request(''))).status === 303, 'common page requires verified session');
  claims = { sub: 'customer', realm_access: { roles: ['org_admin'] } };
  check((await common.GET(request(''))).status === 403, 'common page denies customer roles');
  claims = { sub: 'staff', realm_access: { roles: ['global_admin'] } };
  const commonResponse = await common.GET(request(''));
  const commonHtml = await commonResponse.text();
  check(commonResponse.status === 200 && commonHtml.includes('<h1>Common tasks and controls</h1>'), 'common controls is a real landing page');
  check(!commonHtml.includes('const CATALOGUE=') && commonHtml.includes('consolidation is pending'), 'common page does not imply reviewed cross-framework mappings');
  new vm.Script(commonHtml.match(/<script>([\s\S]*?)<\/script>/)[1]); passed++;
  check(commonHtml.includes('nav-toggle') && commonHtml.includes('const theme ='), 'common navigation and theme controls retained');
  for (const framework of ['iso-27001', 'gdpr', 'soc2']) {
    const html = JSON.parse(fs.readFileSync(path.join(root, 'app/lib/ccl/approved', framework + '.json'))).html;
    check(html.indexOf('Common tasks and controls</a>') < html.indexOf('Product plan</a>'), 'library tree precedes product plan');
    check(!html.includes('Not connected in this catalogue release'), 'unwired navigation placeholders removed');
    check(!html.includes('</svg>Dark</button>') && !html.includes('</svg>Light</button>'), 'icon-only theme labels');
    check(framework === 'soc2' ? !html.includes('table-x-scroll') && html.includes('function fit()') : html.includes('table-x-scroll') && html.includes('window.innerHeight-el.getBoundingClientRect().top'), 'one native scrollbar for SOC 2; existing controls retained elsewhere');
  }
  const retired = load(path.join(root, 'app/app/control-library/route.ts')).GET();
  check(retired.status === 404 && !retired.headers.has('Location'), 'no redirect at non-admin library URL');
  const report = { passed, method: 'Actual route and response modules, real staff-role evaluator, mocked verified-session claims; shipped document syntax and workbook bytes', browserVisualQA: 'Pending', fullApplicationBuild: 'See GitHub build-and-push workflow for the pushed commit' };
  fs.mkdirSync(path.join(root, 'docs/validation'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs/validation/approved-ccl.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(report);
}
main().catch(error => { console.error(error); process.exitCode = 1; });

