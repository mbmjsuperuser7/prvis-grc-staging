export const dynamic = 'force-dynamic'
export function GET() {
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><title>Page not found — PRVIS</title><body><h1>Page not found</h1><p>The administrative catalogue is available in <a href="/admin/ccl/common">Admin Control Library</a>.</p></body></html>', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })
}
