/**
 * @prvis/pbac — Policy model
 * One policy = one grant: who can do what action on what resource under what conditions
 */

export type Product  = 'grc' | 'xdr' | 'mdm' | 'pki' | 'soc' | '*'
export type Action   = 'read' | 'write' | 'submit' | 'sign' | 'admin' | 'fill' | 'delete' | '*'
export type Resource =
  | 'questionnaire' | 'template' | 'risk_register'
  | 'document' | 'vendor' | 'policy' | 'org' | 'user'
  | 'entitlement' | 'methodology' | '*'

export interface PolicyConditions {
  validFrom?:       string        // ISO date — null = no start restriction
  validUntil?:      string        // ISO date — null = no expiry
  usageLimit?:      number | null // null = unlimited
  usageCount?:      number        // incremented on each use (for limited policies)
  delegatedFrom?:   string | null // userId of the person who delegated — null = direct grant
  delegationDepth?: number        // 0 = direct, 1 = delegated once. Max 1.
}

export interface Policy {
  _id?:        string
  identityId:  string             // userId this applies to
  orgId:       string | null      // null = Prvis staff platform-wide policy
  product:     Product
  actions:     Action[]
  resource:    Resource
  resourceId?: string | null      // specific resource ID — null = all of this type
  conditions:  PolicyConditions
  grantedBy:   string             // userId of the granter (or 'system')
  grantedAt:   string             // ISO date
  notes?:      string
}

// ── Prvis staff role templates ───────────────────────────────────────────────
// Applied when a Prvis staff user is given a role — expands to policy documents

export const STAFF_ROLE_POLICIES: Record<string, Omit<Policy, '_id' | 'identityId' | 'grantedBy' | 'grantedAt'>[]> = {
  site_admin: [
    { orgId: null, product: '*', actions: ['*'], resource: '*', conditions: {} }
  ],
  grc_admin: [
    { orgId: null, product: 'grc', actions: ['*'], resource: '*', conditions: {} }
  ],
  grc_consultant: [
    // Scope added at assignment time: orgId + resourceId per engagement
    { orgId: null, product: 'grc', actions: ['read', 'write', 'submit'], resource: '*', conditions: {} }
  ],
  xdr_admin: [
    { orgId: null, product: 'xdr', actions: ['*'], resource: '*', conditions: {} }
  ],
  soc_analyst: [
    { orgId: null, product: 'soc', actions: ['read'], resource: '*', conditions: {} }
  ],
  mdm_admin: [
    { orgId: null, product: 'mdm', actions: ['*'], resource: '*', conditions: {} }
  ],
}

// ── Customer role templates ──────────────────────────────────────────────────
export const CUSTOMER_ROLE_POLICIES: Record<string, (orgId: string) => Omit<Policy, '_id' | 'identityId' | 'grantedBy' | 'grantedAt'>[]> = {
  org_owner: (orgId) => [
    { orgId, product: '*', actions: ['*'], resource: '*', conditions: {} }
  ],
  org_admin: (orgId) => [
    { orgId, product: '*', actions: ['*'], resource: '*', conditions: {} }
  ],
  member: (_orgId) => [
    // Zero access — explicit grants required
    // Or if org uses 'inherit' model, base policies are added separately
  ],
}
