import type { NextRequest } from 'next/server'
import { getSessionClaims } from '@/lib/session'
import { requireStaffAccess } from '@prvis/pbac'
import { catalogueResponse, privateHeaders, type ApprovedFramework } from './approved-response'

/** Both the document and workbook download retain the existing verified staff gate. */
export async function serveApprovedCatalogue(request: NextRequest, framework: ApprovedFramework): Promise<Response> {
  const claims = await getSessionClaims(request)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok || typeof claims?.sub !== 'string' || !claims.sub) {
    const status = gate.ok ? 403 : gate.status
    if (request.nextUrl.searchParams.get('download') === 'workbook') {
      return Response.json({ error: gate.ok ? 'Staff identity required' : gate.error }, { status, headers: privateHeaders })
    }
    return new Response(null, { status: 303, headers: { ...privateHeaders, Location: '/login?reason=staff_only' } })
  }
  const document = framework === 'iso-27001'
    ? (await import('./approved/iso-27001.json')).default
    : (await import('./approved/gdpr.json')).default
  return catalogueResponse(document, framework, claims, request.nextUrl.searchParams.get('download') === 'workbook')
}
