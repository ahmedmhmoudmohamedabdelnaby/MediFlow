import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)

  const url = request.nextUrl.clone()
  const path = url.pathname

  // Public/Asset/API routes we bypass
  if (
    path.startsWith('/_next') ||
    path.startsWith('/api/') ||
    path.includes('.')
  ) {
    return supabaseResponse
  }

  // Auth pages
  const isAuthPage = path === '/login' || path === '/register'
  // Onboarding wizard
  const isOnboardingPage = path.startsWith('/setup')

  if (!user) {
    // If not logged in, only allow access to login or register
    if (!isAuthPage) {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
  } else {
    // User is logged in
    const clinicId = user.app_metadata?.clinic_id

    if (!clinicId) {
      // Authenticated but no clinic setup yet -> must go to onboarding
      if (!isOnboardingPage) {
        url.pathname = '/setup'
        return NextResponse.redirect(url)
      }
    } else {
      // Has clinic -> should not see login/register or setup
      if (isAuthPage || isOnboardingPage) {
        url.pathname = '/appointments' // Default dashboard page
        return NextResponse.redirect(url)
      }
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
export default proxy
