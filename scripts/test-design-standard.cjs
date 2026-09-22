const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ts = require(process.env.TYPESCRIPT_MODULE || 'typescript');
const root = path.resolve(__dirname, '..');
let claims, documentReads;
function load(file) {
  const source = fs.readFileSync(file, 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { esModuleInterop: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  const m = { exports: {} };
  vm.runInNewContext(js, { module: m, exports: m.exports, Response, URL, process: { env: {} }, require(name) {
    if(name === '@/lib/session') return { claimsFromCookie: async () => claims };
    if(name === '@prvis/pbac') return load(path.join(root, 'app/packages/pbac/staff-access.ts'));
    if(name === './staff-roles') return load(path.join(root, 'app/packages/pbac/staff-roles.ts'));
    if(name === '@/lib/design-standard/content.json') { documentReads++; return require(path.join(root, 'app/lib/design-standard/content.json')); }
    throw Error(name);
  }});
  return m.exports;
}
const route = load(path.join(root, 'app/app/global-admin/design-standard/route.ts'));
const request = (suffix = '') => ({ cookies: { get: () => ({ value: 'test-cookie' }) }, nextUrl: new URL('https://grc.prvis.com/global-admin/design-standard' + suffix) });
test('anonymous/invalid session redirects without importing private content', async () => {
  claims = null; documentReads = 0;
  const r = await route.GET(request());
  assert.equal(r.status, 303); assert.equal(documentReads, 0);
  assert.equal(new URL(r.headers.get('location')).searchParams.get('callbackUrl'), 'https://grc.prvis.com/global-admin/design-standard');
});
for (const roles of [[], ['prvis_admin'], ['tenant_admin'], ['org_admin'], ['consultant'], ['sales'], ['analyst'], ['admin']]) {
  test('denies roles ' + JSON.stringify(roles), async () => {
    claims = { sub: 'user', realm_access: { roles } }; documentReads = 0;
    for (const doc of ['', '?doc=soc2-editor', '?doc=soc2-client-execution-inventory']) {
      const r = await route.GET(request(doc));
      assert.equal(r.status, 403); assert.equal(documentReads, 0);
      assert.match(r.headers.get('cache-control'), /no-store/);
      assert.doesNotMatch(await r.text(), /Purpose and precedence|Browser execution baseline/);
    }
  });
}
test('rejects role hints outside verified realm roles and missing subject', async () => {
  for (const c of [{ sub: 'user', staffRole: 'global_admin' }, { realm_access: { roles: ['global_admin'] } }]) {
    claims = c; documentReads = 0;
    assert.equal((await route.GET(request())).status, 403); assert.equal(documentReads, 0);
  }
});
test('global admin gets complete document and protected supporting documents', async () => {
  claims = { sub: 'global-user', realm_access: { roles: ['global_admin'] } };
  for(const doc of ['', '?doc=soc2-editor', '?doc=soc2-client-execution-inventory']) {
    const r = await route.GET(request(doc)); const html = await r.text();
    assert.equal(r.status, 200); assert.match(r.headers.get('cache-control'), /private, no-store/);
    assert.match(r.headers.get('content-security-policy'), /script-src 'none'/);
    assert.doesNotMatch(html, /<script\b/i);
    if(!doc) { assert.match(html, /<table>/); assert.match(html, /Decision history/); assert.match(html, /id="section-16"/); }
  }
  assert.equal((await route.GET(request('?doc=__proto__'))).status, 404);
  assert.equal((await route.GET(request('?doc=../../secret'))).status, 404);
});
