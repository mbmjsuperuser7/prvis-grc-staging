import type { NextRequest } from 'next/server'
import { createHash } from 'node:crypto'
import { claimsFromCookie } from '@/lib/session'
import { privateHeaders } from '@/lib/ccl/approved-response'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export async function GET(req: NextRequest) {
 const claims=await claimsFromCookie(req.cookies.get(process.env.SESSION_COOKIE_NAME||'prvis_session')?.value)
 if(!claims?.sub)return new Response('Sign in to access GRC administration.',{status:401,headers:privateHeaders})
 if(!(claims.realm_access?.roles||[]).some((r:string)=>['global_admin','prvis_admin','consultant'].includes(r)))return new Response('GRC administration access required.',{status:403,headers:privateHeaders})
 const {html}=(await import('@/lib/admin/home.json')).default
 const script=html.match(/<script>([\s\S]*?)<\/script>/)![1],hash=createHash('sha256').update(script).digest('base64')
 return new Response(html,{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`default-src 'self'; script-src 'sha256-${hash}'; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'`}})
}
