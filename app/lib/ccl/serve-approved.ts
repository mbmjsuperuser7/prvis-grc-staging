import type { NextRequest } from 'next/server'
import { claimsFromCookie } from '@/lib/session'
import { requireStaffAccess } from '@prvis/pbac'
import { catalogueResponse, privateHeaders, type ApprovedFramework } from './approved-response'

/** Both the document and workbook download retain the existing verified staff gate. */
export async function serveApprovedCatalogue(request: NextRequest, framework: ApprovedFramework): Promise<Response> {
  const claims = await claimsFromCookie(request.cookies.get(process.env.SESSION_COOKIE_NAME || 'prvis_session')?.value)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok || typeof claims?.sub !== 'string' || !claims.sub) {
    const status = gate.ok ? 403 : gate.status
    if (request.nextUrl.searchParams.get('download') === 'workbook') {
      return Response.json({ error: gate.ok ? 'Staff identity required' : gate.error }, { status, headers: privateHeaders })
    }
    if (status === 401) {
      const login = new URL('/login', process.env.LOGIN_URL || 'https://login.prvis.com')
      const callback = new URL('/admin/ccl/' + framework, process.env.APP_PUBLIC_URL || 'https://grc.prvis.com')
      login.searchParams.set('callbackUrl', callback.toString())
      const headers = new Headers({ ...privateHeaders, Location: login.toString() })
      const cookieName = process.env.SESSION_COOKIE_NAME || 'prvis_session'
      // Identity must not reuse the cookie that this app could not validate/refresh.
      headers.append('Set-Cookie', `${cookieName}=; Path=/; Domain=.prvis.com; Max-Age=0; HttpOnly; Secure; SameSite=Lax`)
      headers.append('Set-Cookie', `${cookieName}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`)
      return new Response(null, { status: 303, headers })
    }
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Staff access required — PRVIS</title><body style="background:#090b0b;color:#edf4f4;font:16px system-ui;padding:48px"><main><h1>Staff access required</h1><p>This catalogue requires the global_admin staff role.</p><p>Your current session does not meet this requirement. If your role was recently updated, sign out and sign in again.</p><a style="color:#2ed3d0" href="/dashboard">Return to dashboard</a></main></body></html>`, {
      status: 403, headers: { ...privateHeaders, 'Content-Type': 'text/html; charset=utf-8' },
    })
  }
  if (framework === 'common' && request.nextUrl.searchParams.has('download')) return new Response('No shared catalogue workbook has been published.', { status: 404, headers: privateHeaders })
  const document = framework === 'common'
    ? (await import('./approved/common.json')).default
    : framework === 'iso-27001'
    ? (await import('./approved/iso-27001.json')).default
    : framework === 'soc2'
    ? (await import('./approved/soc2.json')).default
    : (await import('./approved/gdpr.json')).default
  return catalogueResponse(document, framework, claims, request.nextUrl.searchParams.get('download') === 'workbook')
}
