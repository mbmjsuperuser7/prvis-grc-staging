export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { getSessionClaims } from '@/lib/session'
import { requireStaffAccess } from '@prvis/pbac'
import IsoCclClient from './_Client'

// CCL is Prvis-internal content authoring, never customer-facing (see
// CCL_GOALS_VIKAS.md point 2 and point 13). Staff-gated the same way as
// /control-library and /admin/ccf/catalog.
export default async function IsoCclPage() {
  const cookieStore = cookies()
  const fakeReq = { cookies: cookieStore } as any
  const claims = await getSessionClaims(fakeReq)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok) redirect('/login?reason=staff_only')
  return <IsoCclClient />
}
