/**
 * @prvis/pbac — Staff access
 * Separate from customer PBAC (model.ts/evaluator.ts/enforce.ts), which is
 * per-org, per-resource, MongoDB-policy-based. Staff access is simpler:
 * Prvis employees hold Keycloak REALM roles (assigned in Keycloak itself,
 * not stored as Mongo Policy documents), present on every verified JWT as
 * the standard `realm_access.roles` claim. This checks that claim directly
 * -- no database round trip needed, unlike customer PBAC's can().
 *
 * Use this for internal, Prvis-only tooling (CCL authoring, product-plan
 * tracker, source catalogue, etc.) -- never for customer-facing, org-scoped
 * data. That still goes through requireAccess() in enforce.ts.
 */

import { STAFF_ROLES, type StaffRole } from './staff-roles'

export type StaffClaims = { realm_access?: { roles?: string[] } } | null | undefined

export function getStaffRoles(claims: StaffClaims): StaffRole[] {
  const kcRoles = new Set(claims?.realm_access?.roles || [])
  return (Object.keys(STAFF_ROLES) as StaffRole[]).filter(
    role => kcRoles.has(STAFF_ROLES[role].kcRole)
  )
}

export function isStaff(claims: StaffClaims, allowed?: StaffRole[]): boolean {
  const roles = getStaffRoles(claims)
  if (roles.length === 0) return false
  if (!allowed || allowed.length === 0) return true
  return roles.some(r => allowed.includes(r))
}

export type StaffAccessResult =
  | { ok: true; roles: StaffRole[] }
  | { ok: false; status: number; error: string }

export function requireStaffAccess(claims: StaffClaims, allowed?: StaffRole[]): StaffAccessResult {
  if (!claims) return { ok: false, status: 401, error: 'Unauthorised' }
  const roles = getStaffRoles(claims)
  if (roles.length === 0) return { ok: false, status: 403, error: 'Prvis staff access required' }
  if (allowed && allowed.length > 0 && !roles.some(r => allowed.includes(r))) {
    return { ok: false, status: 403, error: `Requires one of: ${allowed.join(', ')}` }
  }
  return { ok: true, roles }
}
