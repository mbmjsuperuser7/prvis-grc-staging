import { createAuthMiddleware } from '@/lib/session'

export const middleware = createAuthMiddleware()

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/questionnaire/:path*',
    '/documents/:path*',
    '/templates/:path*',
    '/settings/:path*',
    '/compliance/:path*',
    '/onboarding/:path*',
    '/control-library/:path*',
    '/admin/:path*',
  ],
}
