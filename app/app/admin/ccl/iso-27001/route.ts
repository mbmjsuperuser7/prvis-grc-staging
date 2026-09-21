import type { NextRequest } from 'next/server'
import { serveApprovedCatalogue } from '@/lib/ccl/serve-approved'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export function GET(request: NextRequest) {
  return serveApprovedCatalogue(request, 'iso-27001')
}
