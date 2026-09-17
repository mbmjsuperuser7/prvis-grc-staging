export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { getSessionClaims } from '@/lib/session'
import { requireStaffAccess } from '@prvis/pbac'
import GdprCclClient from './_Client'

export default async function GdprCclPage() {
  const cookieStore = cookies()
  const fakeReq = { cookies: cookieStore } as any
  const claims = await getSessionClaims(fakeReq)
  const gate = requireStaffAccess(claims, ['global_admin'])
  if (!gate.ok) redirect('/login?reason=staff_only')
  return <GdprCclClient />
}
