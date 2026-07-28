/**
 * @prvis/db — Regional MongoDB router
 *
 * Identity data  → Americas cluster (always — platform concern)
 * Customer data  → Regional cluster based on user.region
 *
 * Regions: eu (Ireland), americas (N.Virginia), apac (Singapore)
 */

import { MongoClient, Db } from 'mongodb'

export type Region = 'eu' | 'americas' | 'apac'

// Normalize region strings — session may store 'us', DB expects 'americas'
function normalizeRegion(r: string): Region {
  if (r === 'us' || r === 'us-east-1' || r === 'americas') return 'americas'
  if (r === 'eu' || r === 'eu-west-1' || r === 'emea')     return 'eu'
  if (r === 'apac' || r === 'ap-southeast-1')               return 'apac'
  return 'americas'  // safe default
}


const URIS: Record<Region, string> = {
  americas: process.env.MONGODB_URI_AMERICAS!,
  eu:       process.env.MONGODB_URI_EU!,
  apac:     process.env.MONGODB_URI_APAC!,
}

// Identity always lives on Americas cluster
const IDENTITY_URI = process.env.MONGODB_URI_AMERICAS!

// ── Connection pool (one client per region per process) ──────────────────────
declare global {
  var _prvisDbClients: Partial<Record<Region | 'identity', MongoClient>> | undefined
}

if (!global._prvisDbClients) global._prvisDbClients = {}

async function getClient(region: Region | 'identity'): Promise<MongoClient> {
  if (!global._prvisDbClients![region]) {
    const uri = region === 'identity' ? IDENTITY_URI : URIS[region as Region]
    if (!uri) throw new Error(`MONGODB_URI for region "${region}" is not set`)
    const client = new MongoClient(uri)
    await client.connect()
    global._prvisDbClients![region] = client
  }
  return global._prvisDbClients![region]!
}

// ── Identity DB — users, orgs, policies ──────────────────────────────────────
// Renamed from 'prvis-identity' to 'user-db-amer', matching the agreed naming
// convention (user-db-amer/eu/apac) -- migration already completed and verified
// byte-for-byte identical. Still Americas-only for now; the actual multi-region
// routing logic is a deliberately separate, later step, not bundled into this
// rename (that combination is exactly what went wrong before).
export async function getIdentityDb(): Promise<Db> {
  const client = await getClient('identity')
  return client.db('user-db-amer')
}

export async function getIdentityCollection(name: string) {
  const db = await getIdentityDb()
  return db.collection(name)
}

// ── Regional DB — customer data (GRC documents, questionnaires, etc.) ────────
// Database name itself is now region-specific too (grc-db-amer/eu/apac), matching
// the agreed convention -- this function already took a region parameter and
// connected to the correct cluster; only the database NAME within that cluster
// was still constant. 'americas' maps to the 'amer' suffix specifically since
// normalizeRegion returns the full word, not the convention's abbreviation.
function regionSuffix(region: Region): string {
  return region === 'americas' ? 'amer' : region
}

export async function getRegionalDb(region: Region | string): Promise<Db> {
  const normalized = normalizeRegion(region as string)
  const client = await getClient(normalized)
  return client.db(`grc-db-${regionSuffix(normalized)}`)
}

export async function getRegionalCollection(region: Region, name: string) {
  const db = await getRegionalDb(region)
  return db.collection(name)
}

// ── Convenience: get collection for a known user region ──────────────────────
export async function getUserCollection(userRegion: string, name: string) {
  return getRegionalCollection(normalizeRegion(userRegion || 'americas'), name)
}

// ── NextAuth MongoDB adapter client (identity cluster) ───────────────────────
// next-auth MongoDBAdapter expects a Promise<MongoClient>
let _identityClientPromise: Promise<MongoClient> | null = null
export function getIdentityClientPromise(): Promise<MongoClient> {
  if (!_identityClientPromise) {
    const client = new MongoClient(IDENTITY_URI)
    _identityClientPromise = client.connect()
  }
  return _identityClientPromise
}


// ── System DB — Prvis-owned GRC data (frameworks, PCF controls, templates) ──
// Read-only for apps. Written by Prvis seeder scripts only.
// Stored on identity cluster (Americas) — not tenant data, no residency requirement.
export async function getSystemDb(): Promise<Db> {
  const client = await getClient('identity')
  return client.db('prvis_system')
}

export async function getSystemCollection(name: string) {
  const db = await getSystemDb()
  return db.collection(name)
}

// ── Tenant GRC DB — per-region, per-org, always includes orgId ────────────────
// All queries MUST include orgId filter — enforced by getOrgCollection helper
export async function getOrgCollection(region: string, collection: string, orgId: string) {
  const db  = await getRegionalDb(normalizeRegion(region || 'americas'))
  const col = db.collection(`grc_${collection}`)
  // Return a wrapped collection that enforces orgId on all operations
  return {
    col,
    orgId,
    // find always injects orgId
    find: (filter: any = {}) => col.find({ ...filter, orgId }),
    findOne: (filter: any = {}) => col.findOne({ ...filter, orgId }),
    insertOne: (doc: any) => col.insertOne({ ...doc, orgId }),
    insertMany: (docs: any[]) => col.insertMany(docs.map(d => ({ ...d, orgId }))),
    updateOne: (filter: any, update: any, options?: any) =>
      col.updateOne({ ...filter, orgId }, update, options),
    updateMany: (filter: any, update: any) =>
      col.updateMany({ ...filter, orgId }, update),
    deleteOne: (filter: any) => col.deleteOne({ ...filter, orgId }),
    deleteMany: (filter: any) => col.deleteMany({ ...filter, orgId }),
    countDocuments: (filter: any = {}) => col.countDocuments({ ...filter, orgId }),
    aggregate: (pipeline: any[]) =>
      col.aggregate([{ $match: { orgId } }, ...pipeline]),
  }
}

// Convenience helper for GRC collections - defaults to americas region
export async function getGrcCollection(name: string, region: string = 'americas') {
  return getRegionalCollection(region as Region, name)
}
