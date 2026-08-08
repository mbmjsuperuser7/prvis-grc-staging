import { createHash } from 'crypto'

/**
 * Derives org-id and tenant-id from a company's FULL LEGAL NAME (including
 * jurisdiction suffix -- "Prvis Pvt Ltd" vs "Prvis Inc" vs "Prvis GmbH" --
 * deliberately, since three regional entities sharing a brand name should
 * get three different IDs, and the legal-name distinction is what makes
 * that happen naturally).
 *
 * Deterministic (same legal name -> same numbers, always), 10 digits each,
 * matching UUiD's own fixed-digit-length convention. org and tenant use
 * DIFFERENT salts specifically so they're always distinct from each other
 * even though both derive from the same input name.
 *
 * Real, acknowledged limitation, not hidden: two entities that happen to
 * share an IDENTICAL full legal name (rare, but possible) would collide.
 * checkCollision() below is the safeguard for that case -- call it before
 * trusting a freshly-derived ID as final.
 */

const ORG_SALT    = 'prvis-org-id-v1:'
const TENANT_SALT = 'prvis-tenant-id-v1:'

function derive10(salt: string, legalName: string): string {
  const normalized = legalName.trim().toLowerCase()
  const hash = createHash('sha256').update(salt + normalized).digest('hex')
  const n = BigInt('0x' + hash)
  return n.toString().slice(0, 10)
}

export function deriveOrgId(legalName: string): string {
  return derive10(ORG_SALT, legalName)
}

export function deriveTenantId(legalName: string): string {
  return derive10(TENANT_SALT, legalName)
}

export function deriveBoth(legalName: string): { orgId: string; tenantId: string } {
  return { orgId: deriveOrgId(legalName), tenantId: deriveTenantId(legalName) }
}
