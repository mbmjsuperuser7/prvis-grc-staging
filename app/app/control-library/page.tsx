export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { getSessionClaims } from '@/lib/session'
import { requireStaffAccess } from '@prvis/pbac'
import ControlLibraryClient from './_Client'

// This is Prvis-internal content authoring (the Common Control Library
// itself), not customer data -- gated by staff role via requireStaffAccess,
// not by customer entitlement/PBAC. See packages/pbac/staff-access.ts.
export default async function ControlLibraryPage() {
  const cookieStore = cookies()
  const fakeReq = { cookies: cookieStore } as any
  const claims = await getSessionClaims(fakeReq)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok) redirect('/login?reason=staff_only')
  return <ControlLibraryClient />
}
