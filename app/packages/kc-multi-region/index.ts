// Shared, region-aware Keycloak instance mapping + JWT verification -- used by
// every app that independently verifies the session JWT (identity, landing,
// account, grant), so this doesn't get duplicated (and drift) separately in
// each one. A token issued by idp2 (Americas) or idp3 (APAC) has a different
// signing key than idp1 (EU) -- verifying it against the wrong instance's JWKS
// always fails, regardless of how valid the token actually is.

export type Region = 'eu' | 'americas' | 'apac'

const KC_INTERNAL: Record<Region, string> = {
  eu:       process.env.KEYCLOAK_INTERNAL_URL_EU       || process.env.KEYCLOAK_INTERNAL_URL || '',
  americas: process.env.KEYCLOAK_INTERNAL_URL_AMERICAS || '',
  apac:     process.env.KEYCLOAK_INTERNAL_URL_APAC     || '',
}

export function normalizeRegion(r?: string | null): Region {
  if (r === 'americas' || r === 'us' || r === 'amer') return 'americas'
  if (r === 'apac') return 'apac'
  return 'eu' // safe default -- matches idp1, the instance with real, existing users
}

// One JWKS cache entry per region -- each KC instance has its own separate
// signing keys, so a single shared cache would cache one instance's keys and
// incorrectly use them to verify a different instance's tokens.
const jwksCache: Record<string, { data: any; cachedAt: number }> = {}

export async function getJWKS(region?: string) {
  const key = normalizeRegion(region)
  const cached = jwksCache[key]
  if (cached && Date.now() - cached.cachedAt < 15 * 60 * 1000) return cached.data
  const realm = process.env.KEYCLOAK_REALM || 'prvis'
  const url = `${KC_INTERNAL[key]}/realms/${realm}/protocol/openid-connect/certs`
  const res = await fetch(url)
  if (!res.ok) throw new Error('JWKS fetch failed')
  const data = await res.json()
  jwksCache[key] = { data, cachedAt: Date.now() }
  return data
}

export function getTokenUrl(region?: string): string {
  const key = normalizeRegion(region)
  const realm = process.env.KEYCLOAK_REALM || 'prvis'
  return `${KC_INTERNAL[key]}/realms/${realm}/protocol/openid-connect/token`
}

/**
 * Verifies a JWT's signature against the correct region's JWKS. Requires
 * Node.js crypto -- caller must dynamically import it in Edge-runtime contexts,
 * same convention already used by each app's own session.ts.
 */
export async function verifyTokenSignature(
  token: string,
  region: string | undefined,
  crypto: typeof import('crypto')
): Promise<any | null> {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const header  = JSON.parse(Buffer.from(parts[0], 'base64url').toString())
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString())
    if (payload.exp * 1000 < Date.now()) return null
    const jwks = await getJWKS(region)
    const key  = jwks.keys?.find((k: any) => k.kid === header.kid && k.use === 'sig')
    if (!key) return null
    const pubKey = crypto.createPublicKey({ key: { kty: key.kty, n: key.n, e: key.e }, format: 'jwk' })
    const valid  = crypto.verify('sha256', Buffer.from(`${parts[0]}.${parts[1]}`), pubKey, Buffer.from(parts[2], 'base64url'))
    return valid ? payload : null
  } catch { return null }
}
