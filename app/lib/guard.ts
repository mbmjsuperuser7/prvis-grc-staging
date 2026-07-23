import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { claimsFromCookie } from './session'

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'prvis_session'
const LOGIN = 'https://login.prvis.com/login'
const HOME  = 'https://grc.prvis.com'

export async function serverClaims(): Promise<any | null> {
  return claimsFromCookie(cookies().get(COOKIE_NAME)?.value)
}
export async function requireUser(callbackUrl?: string): Promise<any> {
  const c = await serverClaims()
  if (!c) redirect(`${LOGIN}${callbackUrl ? '?callbackUrl='+encodeURIComponent(callbackUrl) : ''}`)
  return c
}
export async function requireRole(role: string, callbackUrl?: string): Promise<any> {
  const c = await requireUser(callbackUrl)
  const roles = c.realm_access?.roles || []
  if (!roles.includes(role) && c.staffRole !== role) redirect(HOME)
  return c
}
