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
// 2026-12-15 (Vikas: "that's NOT ok"): fail CLOSED. Before, any error reading the licence store answered "entitled"
// (comment: bootstrapping), so a database fault handed out licences. Now an error answers "not entitled" and is logged.
// The licence must be active, inside its validity, and its quantity not used up. `entitlements` lets a test pass a
// stand-in for the collection.
export async function hasFeature(orgId: string, product: string, feature: string,
  entitlements: () => Promise<any> = () => getIdentityCollection('entitlements')): Promise<boolean> {
  if (!orgId || !product || !feature) return false
  try {
    const col = await entitlements()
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
    if (ent.quantity !== null && ent.quantity !== undefined && !(Number(ent.used) < Number(ent.quantity))) return false
    return true
  } catch (e) {
    console.error('entitlement check failed, answered not entitled:', String(e).slice(0, 160))
    return false
  }
}

// ── Remaining usage ────────────────────────────────────────────────────────
// 2026-12-15: an error answers 0 (none left), never null (= unlimited).
export async function remainingQuantity(orgId: string, product: string, feature: string,
  entitlements: () => Promise<any> = () => getIdentityCollection('entitlements')): Promise<number | null> {
  try {
    const col = await entitlements()
    const ent = await col.findOne({ orgId, product, feature, active: true })
    if (!ent) return 0
    if (ent.quantity === null) return null // unlimited
    return Math.max(0, ent.quantity - ent.used)
  } catch (e) {
    console.error('entitlement quantity read failed, answered 0:', String(e).slice(0, 160))
    return 0
  }
}

// ── Increment usage count ──────────────────────────────────────────────────
// 2026-12-15: counts only while quantity is left (atomic), and an error is thrown, not swallowed: a use that was not
// counted would be a free use. Returns false when nothing is left.
export async function consumeEntitlement(orgId: string, product: string, feature: string,
  entitlements: () => Promise<any> = () => getIdentityCollection('entitlements')): Promise<boolean> {
  const col = await entitlements()
  const r = await col.updateOne(
    { orgId, product, feature, active: true, $or: [{ quantity: null }, { $expr: { $lt: ['$used', '$quantity'] } }] },
    { $inc: { used: 1 } }
  )
  return r.modifiedCount === 1
}

// ── List all entitlements for an org ───────────────────────────────────────
export async function listEntitlements(orgId: string): Promise<Entitlement[]> {
  try {
    const col = await getIdentityCollection('entitlements')
    return col.find({ orgId }).sort({ createdAt: -1 }).toArray() as Promise<Entitlement[]>
  } catch (e) {
    console.error('entitlement list failed:', String(e).slice(0, 160))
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
