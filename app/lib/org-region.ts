import { getRegionalIdentityCollection } from '@prvis/db'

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
 * FIXED (found via a holistic re-check, not a new report): this previously called
 * getIdentityCollection('orgs') -- the single, always-Americas collection. Once orgs
 * became genuinely region-sharded (admin/orgs/route.ts, fixed the same day), this
 * function would have silently broken for every org created afterward -- unable to
 * find them at all, falling back to 'us' for every single org-scoped route that
 * depends on this function. No session/claims context is available here (called with
 * just an orgId), so this searches all three shards for this specific org -- each a
 * single indexed lookup, not a full scan, so the cost is real but small.
 *
 * Falls back to 'us' only if the org genuinely isn't found in any shard (e.g. a
 * pre-migration org, or a bad orgId) -- matches the existing safe-default convention.
 */
/**
 * Returns the full org document for a given orgId, searching all three regional
 * shards. Shared by every place that needs a specific org's own record (settings,
 * context, audit packages, etc.) -- not just its region -- so this cross-region
 * search logic exists in exactly one place, not duplicated per call site.
 */
export async function getOrgById(orgId: string | null | undefined): Promise<any | null> {
  if (!orgId) return null
  const [colUS, colEU, colAPAC] = await Promise.all([
    getRegionalIdentityCollection('americas', 'orgs'),
    getRegionalIdentityCollection('eu', 'orgs'),
    getRegionalIdentityCollection('apac', 'orgs'),
  ])
  return await colUS.findOne({ _id: orgId as any })
    || await colEU.findOne({ _id: orgId as any })
    || await colAPAC.findOne({ _id: orgId as any })
}

export async function getOrgRegion(orgId: string | null | undefined): Promise<string> {
  const org = await getOrgById(orgId)
  return (org?.region as string) || 'us'
}
