/**
 * requireAccess — the ONE function every route that serves org/user-scoped
 * data should call. Combines BOTH real gates, in the correct order:
 *
 *   GATE 1 (entitlement) — does the ORG even have this product/module at all?
 *   GATE 2 (PBAC)         — given the org has it, can THIS USER touch THIS
 *                           specific resource?
 *
 * Neither gate replaces the other. Skipping either one re-creates the exact
 * gap found and fixed across this codebase: entitlement alone doesn't stop
 * an unauthorized user within an entitled org; PBAC alone doesn't stop an
 * org that never paid for something at all.
 *
 * Usage (see docs/entitlement-and-authorization.md for the full picture):
 *
 *   const gate = await requireAccess(claims, 'grc', 'read', 'methodology', frameworkId)
 *   if (!gate.ok) return NextResponse.json({ error: gate.error }, { status: gate.status })
 *
 * `resourceId` is optional -- omit it for a coarse, product-level check
 * (e.g. "does this org have grc at all"), matching what hasFeature() alone
 * already checks. Pass it for anything framework/document/vendor-specific.
 */

import { hasFeature } from '@prvis/entitlements'
import { can } from './evaluator'
import type { Action, Resource, Product } from './model'

export type AccessResult =
  | { ok: true }
  | { ok: false; status: number; error: string }

export async function requireAccess(
  claims: { sub: string; orgId?: string | null; activeOrgId?: string | null },
  product: Product,
  action: Action,
  resource: Resource,
  resourceId?: string
): Promise<AccessResult> {
  const orgId = claims.activeOrgId || claims.orgId
  if (!orgId) {
    return { ok: false, status: 400, error: 'No org context' }
  }

  // GATE 1 — entitlement. resourceId, when present, IS the feature/module
  // being checked (e.g. 'iso27001') -- matches the pattern already proven in
  // grc's org-controls route. Falls back to 'access' for the coarse,
  // product-level check when no specific module applies.
  const entitled = await hasFeature(orgId, product, resourceId || 'access').catch(() => false)
  if (!entitled) {
    return { ok: false, status: 403, error: `Org not entitled to ${product}${resourceId ? '/' + resourceId : ''}` }
  }

  // GATE 2 — PBAC. Only reached if the org is genuinely entitled.
  const authorized = await can(claims.sub, orgId, product, action, resource, resourceId)
  if (!authorized) {
    return { ok: false, status: 403, error: `Not authorized for this ${resource}` }
  }

  return { ok: true }
}
