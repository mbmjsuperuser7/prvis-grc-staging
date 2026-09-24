import type { NextRequest } from 'next/server'
import { createHash } from 'node:crypto'
import { claimsFromCookie } from '@/lib/session'
import { privateHeaders } from '@/lib/ccl/approved-response'
const { applyShell } = require('@/lib/admin/shell.cjs')
const { permissions } = require('@/lib/engagement-templates/model.cjs')
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export async function GET(req: NextRequest) {
 const claims=await claimsFromCookie(req.cookies.get(process.env.SESSION_COOKIE_NAME || 'prvis_session')?.value)
 if(!permissions(claims).read)return new Response('Admin template-library access required.',{status:claims?403:401,headers:privateHeaders})
 const document=(await import('@/lib/engagement-templates/page.json')).default
 const html=applyShell(document.html,'templates')
 const script=html.match(/<script>([\s\S]*?)<\/script>/)![1], hash=createHash('sha256').update(script).digest('base64')
 return new Response(html,{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`default-src 'self'; script-src 'sha256-${hash}'; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'`}})
}

