import { NextRequest } from 'next/server'
import { connectorProxy } from '@/lib/connector-broker'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
type Context = { params: { path?: string[] } }
export function GET(req: NextRequest, { params }: Context) {
  return connectorProxy(req, '/portal' + (params.path?.length ? '/' + params.path.join('/') : ''))
}
export const POST = GET
