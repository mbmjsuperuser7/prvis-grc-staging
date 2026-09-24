import { NextRequest } from 'next/server'

/** Server-only BFF. Never return its client key or provider credentials. */
export async function connectorProxy(req: NextRequest, path: string): Promise<Response> {
  const origin = process.env.CONNECTOR_PUBLIC_ORIGIN || 'https://grc.prvis.com'
  const base = process.env.CONNECTOR_BROKER_URL
  const key = process.env.CONNECTOR_CLIENT_KEY
  const headers = { 'Cache-Control': 'private, no-store', 'Vary': 'Cookie' }
  if (!base || !key) return Response.json({ error: 'Shared connector service is not configured' }, { status: 503, headers })
  if (req.method !== 'GET' && req.headers.get('origin') !== origin) {
    return Response.json({ error: 'Same-origin request required' }, { status: 403, headers })
  }
  if (!/^\/(?:portal(?:\/[a-zA-Z0-9_/-]*)?|v1\/(?:catalog|audit|jobs\/[a-zA-Z0-9_-]+(?:\/cancel)?|connections(?:\/[a-zA-Z0-9_-]+(?:\/(?:configure|disconnect|read|plans|collect|jobs|evidence(?:\/[a-zA-Z0-9_-]+)?))?)?|plans\/[a-zA-Z0-9_-]+\/execute))$/.test(path)) {
    return Response.json({ error: 'Unknown connector operation' }, { status: 404, headers })
  }
  try {
    let body: ArrayBuffer | undefined
    if (req.method !== 'GET') {
      const reader = req.body?.getReader()
      const chunks: Uint8Array[] = []
      let total = 0
      if (reader) while (true) {
        const { done, value } = await reader.read()
        if (done) break
        total += value.byteLength
        if (total > 65536) { await reader.cancel(); return Response.json({ error: 'Request too large' }, { status: 413, headers }) }
        chunks.push(value)
      }
      body = new ArrayBuffer(total)
      const bytes = new Uint8Array(body)
      let offset = 0
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
    }
    const target = new URL(base)
    if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) throw new Error('Invalid broker URL')
    target.pathname = path
    target.search = req.nextUrl.search
    const upstream = await fetch(target, {
      method: req.method, redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(90000),
      headers: { 'x-connector-client-key': key, cookie: req.headers.get('cookie') || '',
        'user-agent': req.headers.get('user-agent') || 'PRVIS GRC',
        'content-type': req.headers.get('content-type') || 'application/json' },
      body,
    })
    const responseHeaders = new Headers(headers)
    if (upstream.status === 303) {
      const location = upstream.headers.get('location') || ''
      if (!/^\/connectors\/connection\/[0-9a-f-]{36}$/.test(location)) throw new Error('Invalid connector redirect')
      responseHeaders.set('Location', location)
    } else if (upstream.status >= 300 && upstream.status < 400) throw new Error('Unexpected connector redirect')
    for (const name of ['content-type', 'content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy']) {
      const value = upstream.headers.get(name)
      if (value) responseHeaders.set(name, value)
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders })
  } catch {
    return Response.json({ error: 'Connector request outcome unavailable. Inspect activity before retrying a change' }, { status: 503, headers })
  }
}
