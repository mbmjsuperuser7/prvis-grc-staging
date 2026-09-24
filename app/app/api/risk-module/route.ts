import type { NextRequest } from 'next/server'
import { handle } from '@/lib/risk-module/server'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const GET = (req: NextRequest) => handle(req, 'tenant')
export const POST = (req: NextRequest) => handle(req, 'tenant')
