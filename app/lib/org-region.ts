import { getIdentityCollection } from '@prvis/db'

/**
 * Returns the ORG's own stable region, for org-scoped data (compliance frameworks,
 * evidence, remediation, ROPA, SOA, etc.) -- all of which belong to the company, not
 * to whichever individual employee happens to be logged in.
 *
 * This replaces the previous pattern of using claims.region (the LOGGED-IN USER's own
 * session-level region) to shard org data. That was architecturally wrong: an EU
 * company's US-based employee logging in would have caused that company's own
 * compliance evidence to be read from/written to the US cluster instead of the EU
 * cluster the org itself actually belongs in -- a real data-residency/GDPR concern,
 * not just an internal-consistency one.
 *
 * Falls back to 'us' only if the org record genuinely has no region set (e.g. an org
 * created before this field existed) -- matches the existing safe-default convention
 * used elsewhere, not a silent guess.
 */
export async function getOrgRegion(orgId: string | null | undefined): Promise<string> {
  if (!orgId) return 'us'
  const orgs = await getIdentityCollection('orgs')
  const org = await orgs.findOne({ _id: orgId as any })
  return (org?.region as string) || 'us'
}
