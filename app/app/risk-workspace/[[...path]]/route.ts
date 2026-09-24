import type { NextRequest } from 'next/server'
import { page } from '@/lib/risk-module/server'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const GET = (req: NextRequest) => page(req, 'tenant')
