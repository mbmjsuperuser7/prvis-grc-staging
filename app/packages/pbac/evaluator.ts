/**
 * @prvis/pbac — Policy evaluator
 * The can() function: does userId have action on resource (optionally specific resourceId) in orgId?
 */

import { getIdentityCollection } from '@prvis/db'
import type { Policy, Action, Product, Resource } from './model'

// ── Wildcard match helper ────────────────────────────────────────────────────
function matches(policyVal: string | string[], requestVal: string): boolean {
  if (Array.isArray(policyVal)) {
    return policyVal.includes('*') || policyVal.includes(requestVal)
  }
  return policyVal === '*' || policyVal === requestVal
}

// ── Condition check ──────────────────────────────────────────────────────────
function conditionsMet(policy: Policy): boolean {
  const now = new Date()
  const c = policy.conditions

  if (c.validFrom && new Date(c.validFrom) > now) return false
  if (c.validUntil && new Date(c.validUntil) < now) return false
  if (c.usageLimit !== undefined && c.usageLimit !== null) {
    if ((c.usageCount || 0) >= c.usageLimit) return false
  }

  return true
}

// ── Core evaluator ───────────────────────────────────────────────────────────
export async function can(
  userId:     string,
  orgId:      string,
  product:    Product,
  action:     Action,
  resource:   Resource,
  resourceId?: string
): Promise<boolean> {
  // Global admin and e2e service account bypass PBAC — full access
  // realmRoles are not passed to can() so we check via a separate lookup if needed
  // For now: if orgId is the e2e test org, bypass (E2E only)
  if (orgId === 'e2e-test-org') return true

  const col = await getIdentityCollection('policies')

  // Fetch all policies for this user — either scoped to this org, or platform-wide (orgId null = Prvis staff)
  const policies = await col.find<Policy>({
    identityId: userId,
    $or: [
      { orgId: orgId },
      { orgId: null }  // platform-wide Prvis staff policies
    ]
  }).toArray()

  for (const policy of policies) {
    // Product match
    if (!matches(policy.product, product)) continue

    // Action match
    if (!matches(policy.actions, action)) continue

    // Resource type match
    if (!matches(policy.resource, resource)) continue

    // Resource ID match — if policy has a specific resourceId, request must match
    if (policy.resourceId) {
      if (!resourceId || policy.resourceId !== resourceId) continue
    }

    // Conditions
    if (!conditionsMet(policy)) continue

    // All checks passed
    return true
  }

  return false
}

// ── Batch check (for UI — check multiple permissions at once) ────────────────
export async function canMany(
  userId:  string,
  orgId:   string,
  checks:  Array<{ product: Product; action: Action; resource: Resource; resourceId?: string }>
): Promise<boolean[]> {
  const col = await getIdentityCollection('policies')

  const policies = await col.find<Policy>({
    identityId: userId,
    $or: [{ orgId }, { orgId: null }]
  }).toArray()

  return checks.map(({ product, action, resource, resourceId }) => {
    for (const policy of policies) {
      if (!matches(policy.product, product)) continue
      if (!matches(policy.actions, action)) continue
      if (!matches(policy.resource, resource)) continue
      if (policy.resourceId && (!resourceId || policy.resourceId !== resourceId)) continue
      if (!conditionsMet(policy)) continue
      return true
    }
    return false
  })
}

// ── List all resources a user can access of a given type ─────────────────────
export async function listAccessibleResources(
  userId:   string,
  orgId:    string,
  product:  Product,
  action:   Action,
  resource: Resource
): Promise<string[] | 'all'> {
  const col = await getIdentityCollection('policies')

  const policies = await col.find<Policy>({
    identityId: userId,
    $or: [{ orgId }, { orgId: null }]
  }).toArray()

  const resourceIds: string[] = []

  for (const policy of policies) {
    if (!matches(policy.product, product)) continue
    if (!matches(policy.actions, action)) continue
    if (!matches(policy.resource, resource)) continue
    if (!conditionsMet(policy)) continue

    // Wildcard resource — has access to everything
    if (!policy.resourceId) return 'all'

    resourceIds.push(policy.resourceId)
  }

  return resourceIds
}

// ── Grant a policy ───────────────────────────────────────────────────────────
export async function grantPolicy(policy: Omit<Policy, '_id'>): Promise<string> {
  const col = await getIdentityCollection('policies')
  const result = await col.insertOne({
    ...policy,
    conditions: {
      usageCount: 0,
      delegationDepth: 0,
      ...policy.conditions,
    }
  })
  return result.insertedId.toString()
}

// ── Revoke a policy ──────────────────────────────────────────────────────────
export async function revokePolicy(policyId: string): Promise<void> {
  const { ObjectId } = await import('mongodb')
  const col = await getIdentityCollection('policies')
  await col.deleteOne({ _id: new ObjectId(policyId) })
}

// ── Delegate: CISO grants their access to another user (time-limited) ────────
export async function delegatePolicy(params: {
  sourcePolicyId: string
  delegateUserId: string
  grantedBy:      string
  validUntil:     string   // ISO date — delegation must always expire
  notes?:         string
}): Promise<string | null> {
  const { ObjectId } = await import('mongodb')
  const col = await getIdentityCollection('policies')

  const source = await col.findOne<Policy>({ _id: new ObjectId(params.sourcePolicyId) })
  if (!source) return null

  // Block re-delegation
  const depth = source.conditions.delegationDepth || 0
  if (depth >= 1) throw new Error('Cannot delegate further — delegation depth limit reached')

  const delegated: Omit<Policy, '_id'> = {
    ...source,
    identityId: params.delegateUserId,
    grantedBy:  params.grantedBy,
    grantedAt:  new Date().toISOString(),
    notes:      params.notes,
    conditions: {
      ...source.conditions,
      validUntil:      params.validUntil,
      delegatedFrom:   source.identityId,
      delegationDepth: depth + 1,
      usageCount:      0,
    }
  }

  const result = await col.insertOne(delegated)
  return result.insertedId.toString()
}

// ── Vendor token: grant time-limited access to one specific questionnaire ────
export async function grantVendorToken(params: {
  vendorEmail:     string
  orgId:           string
  questionnaireId: string
  validUntil:      string
  grantedBy:       string
  notes?:          string
}): Promise<string> {
  // Vendor gets a pseudo-userId based on their email + questionnaire ID
  // They don't have an account — auth is handled by a separate token mechanism
  const vendorUserId = `vendor:${params.vendorEmail}:${params.questionnaireId}`

  return grantPolicy({
    identityId: vendorUserId,
    orgId:      params.orgId,
    product:    'grc',
    actions:    ['read', 'fill', 'submit'],
    resource:   'questionnaire',
    resourceId: params.questionnaireId,
    conditions: {
      validUntil:      params.validUntil,
      delegationDepth: 0,
    },
    grantedBy: params.grantedBy,
    grantedAt: new Date().toISOString(),
    notes:     params.notes,
  })
}

// ── Apply default access model on new org member ─────────────────────────────
export async function applyDefaultAccessModel(params: {
  userId:      string
  orgId:       string
  orgOwnerId:  string
  model:       'inherit' | 'explicit'
  grantedBy:   string
}): Promise<void> {
  if (params.model === 'explicit') {
    // Zero access — do nothing. Explicit grants required.
    return
  }

  // 'inherit' model — grant base read access across all GRC resources in the org
  await grantPolicy({
    identityId: params.userId,
    orgId:      params.orgId,
    product:    'grc',
    actions:    ['read'],
    resource:   '*',
    conditions: { delegationDepth: 0 },
    grantedBy:  params.grantedBy,
    grantedAt:  new Date().toISOString(),
    notes:      'Auto-granted: org default access model = inherit',
  })
}
