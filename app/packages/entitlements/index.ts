/**
 * @prvis/entitlements
 * Entitlement-based licensing.
 * Admin manually activates features. Stripe webhook integration planned.
 */
import { getIdentityCollection } from '@prvis/db'

export interface Entitlement {
  _id?:             string
  orgId:            string
  product:          string
  feature:          string
  quantity:         number | null   // null = unlimited
  used:             number
  validFrom:        string
  validUntil:       string | null   // null = perpetual
  stripePaymentId?: string
  addedBy:          string
  notes?:           string
  createdAt:        string
  active:           boolean
}

// ── Check if org has a feature ─────────────────────────────────────────────
export async function hasFeature(orgId: string, product: string, feature: string): Promise<boolean> {
  try {
    const col = await getIdentityCollection('entitlements')
    const ent = await col.findOne({
      orgId,
      product,
      feature,
      active: true,
      $or: [
        { validUntil: null },
        { validUntil: { $gt: new Date().toISOString() } }
      ]
    })
    if (!ent) return false
    // Check quantity
    if (ent.quantity !== null && ent.used >= ent.quantity) return false
    return true
  } catch {
    // If entitlements collection doesn't exist yet, allow all (bootstrapping)
    return true
  }
}

// ── Remaining usage ────────────────────────────────────────────────────────
export async function remainingQuantity(orgId: string, product: string, feature: string): Promise<number | null> {
  try {
    const col = await getIdentityCollection('entitlements')
    const ent = await col.findOne({ orgId, product, feature, active: true })
    if (!ent) return 0
    if (ent.quantity === null) return null // unlimited
    return Math.max(0, ent.quantity - ent.used)
  } catch {
    return null
  }
}

// ── Increment usage count ──────────────────────────────────────────────────
export async function consumeEntitlement(orgId: string, product: string, feature: string): Promise<void> {
  try {
    const col = await getIdentityCollection('entitlements')
    await col.updateOne(
      { orgId, product, feature, active: true },
      { $inc: { used: 1 } }
    )
  } catch { /* silent */ }
}

// ── List all entitlements for an org ───────────────────────────────────────
export async function listEntitlements(orgId: string): Promise<Entitlement[]> {
  try {
    const col = await getIdentityCollection('entitlements')
    return col.find({ orgId }).sort({ createdAt: -1 }).toArray() as Promise<Entitlement[]>
  } catch {
    return []
  }
}

// ── Grant an entitlement (admin action) ────────────────────────────────────
export async function grantEntitlement(ent: Omit<Entitlement, '_id'>): Promise<string> {
  const col = await getIdentityCollection('entitlements')
  const result = await col.insertOne({ ...ent, createdAt: new Date().toISOString() })
  return result.insertedId.toString()
}

// ── Revoke an entitlement ──────────────────────────────────────────────────
export async function revokeEntitlement(entitlementId: string): Promise<void> {
  const { ObjectId } = await import('mongodb')
  const col = await getIdentityCollection('entitlements')
  await col.updateOne({ _id: new ObjectId(entitlementId) }, { $set: { active: false } })
}

// ── Feature definitions — what features exist per product ─────────────────
export const FEATURES = {
  grc: {
    vendor_questionnaire: { label: 'Vendor security questionnaire',    free: true  },
    nis2_checklist:       { label: 'NIS2 readiness checklist',         free: true  },
    risk_register:        { label: 'Risk register',                     free: true  },
    ai_customisation:     { label: 'AI template customisation',         free: false },
    advanced_templates:   { label: 'Advanced templates (ISO 27001, SOC 2)', free: false },
    vendor_sharing:       { label: 'Vendor response collection',        free: false },
    document_signing:     { label: 'Cryptographic document signing',    free: false },
    multi_user:           { label: 'Multi-user collaboration',          free: false },
  }
} as const

export { deriveOrgId, deriveTenantId, deriveBoth } from './org-id'
