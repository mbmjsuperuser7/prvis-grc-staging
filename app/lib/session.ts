/**
 * session.ts — Edge Runtime compatible
 * 
 * Middleware: optimistic cookie presence check only (edge runtime)
 * API routes: full JWT verification using Node.js crypto (node runtime)
 */
import { NextRequest, NextResponse } from 'next/server'

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'prvis_session'
const LOGIN_URL   = process.env.LOGIN_URL || 'https://login.prvis.com'
const PUBLIC_URL  = process.env.APP_PUBLIC_URL || ''

function publicUrl(req: NextRequest): string {
  // Prefer forwarded host (cloudflared) so callbackUrl is the public URL, not
  // the container's internal 0.0.0.0:PORT.
  const host  = req.headers.get('x-forwarded-host') || req.headers.get('host')
  const proto = req.headers.get('x-forwarded-proto') || 'https'
  if (host) {
    const url = new URL(req.url)
    return `${proto}://${host}${url.pathname}${url.search}`
  }
  if (!PUBLIC_URL) return req.url
  const url = new URL(req.url)
  return `${PUBLIC_URL}${url.pathname}${url.search}`
}

// ── Middleware: optimistic check (edge runtime safe) ─────────────────────────
// Just checks cookie presence — fast, no crypto needed
// Full JWT verification happens in page components via /api/auth/session

export function createAuthMiddleware() {
  return async function middleware(req: NextRequest): Promise<NextResponse> {
    const cookie = req.cookies.get(COOKIE_NAME)?.value

    if (!cookie) {
      const loginUrl = new URL('/login', LOGIN_URL)
      loginUrl.searchParams.set('callbackUrl', publicUrl(req))
      return NextResponse.redirect(loginUrl)
    }

    // Cookie exists — pass through
    // Page component will verify JWT via /api/auth/session and redirect if invalid
    return NextResponse.next()
  }
}

// ── API routes: full verification (Node.js runtime) ──────────────────────────
// These run in Node.js runtime and can use crypto

export async function getSessionClaims(req: NextRequest): Promise<any | null> {
  // Dynamically import Node.js crypto — only works in Node.js runtime (API routes)
  const { default: crypto } = await import('crypto')
  const { verifyTokenSignature } = await import('@prvis/kc-multi-region')

  const raw = req.cookies.get(COOKIE_NAME)?.value
  if (!raw) return null

  // Decrypt
  try {
    const secret = process.env.SESSION_SECRET || ''
    const key    = crypto.createHash('sha256').update(secret).digest()
    const buf    = Buffer.from(raw, 'base64url')
    const iv     = buf.slice(0, 12)
    const tag    = buf.slice(12, 28)
    const enc    = buf.slice(28)
    const d      = crypto.createDecipheriv('aes-256-gcm', key, iv)
    d.setAuthTag(tag)
    const decrypted = Buffer.concat([d.update(enc), d.final()]).toString()
    const session   = JSON.parse(decrypted)

    // FIXED: previously always verified against a single, hardcoded EU JWKS
    // endpoint -- a user authenticated via idp2/idp3 would fail here regardless
    // of token validity, since each instance has its own separate signing keys.
    return await verifyTokenSignature(session.accessToken, session.region, crypto)
  } catch { return null }
}

export function getSessionFromReq(req: NextRequest): any | null {
  try {
    const { createHash, createDecipheriv } = require('crypto')
    const raw    = req.cookies.get(COOKIE_NAME)?.value
    if (!raw) return null
    const secret = process.env.SESSION_SECRET || ''
    const key    = createHash('sha256').update(secret).digest()
    const buf    = Buffer.from(raw, 'base64url')
    const iv     = buf.slice(0, 12)
    const tag    = buf.slice(12, 28)
    const enc    = buf.slice(28)
    const d      = createDecipheriv('aes-256-gcm', key, iv)
    d.setAuthTag(tag)
    return JSON.parse(Buffer.concat([d.update(enc), d.final()]).toString())
  } catch { return null }
}

// ── Server-component core: validate a raw cookie, refresh on expiry ───────────
export async function refreshTokens(refreshToken: string, region?: string): Promise<any> {
  const { getTokenUrl } = await import('@prvis/kc-multi-region')
  const url = getTokenUrl(region)
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: process.env.KEYCLOAK_CLIENT_ID || '',
      client_secret: process.env.KEYCLOAK_CLIENT_SECRET || '',
      refresh_token: refreshToken,
    }),
  })
  if (!res.ok) throw new Error('refresh failed')
  return res.json()
}

export async function claimsFromCookie(raw: string | undefined): Promise<any | null> {
  try {
    if (!raw) return null
    const { createHash, createDecipheriv } = require('crypto')
    const crypto = require('crypto')
    const { verifyTokenSignature } = await import('@prvis/kc-multi-region')
    const secret = process.env.SESSION_SECRET || ''
    const key    = createHash('sha256').update(secret).digest()
    const buf    = Buffer.from(raw, 'base64url')
    const d      = createDecipheriv('aes-256-gcm', key, buf.slice(0,12)); d.setAuthTag(buf.slice(12,28))
    const session = JSON.parse(Buffer.concat([d.update(buf.slice(28)), d.final()]).toString())
    if (!session?.accessToken) return null

    // FIXED: previously always verified against a single, hardcoded EU JWKS
    // endpoint, and refreshed against the same fixed instance regardless of
    // which one actually issued the token.
    const region = session.region
    let claims = await verifyTokenSignature(session.accessToken, region, crypto)
    if (!claims && session.refreshToken) {
      try {
        const r = await refreshTokens(session.refreshToken, region)
        if (!r?.access_token) return null
        claims = await verifyTokenSignature(r.access_token, region, crypto)
      } catch { return null }
    }
    return claims
  } catch { return null }
}
