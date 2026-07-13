import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { AUTH_COOKIE_NAME, parseAuthUser } from '@/lib/auth-cookie'

const PUBLIC_PATHS = new Set(['/', '/login', '/signup', '/forgot-password'])

const PUBLIC_ASSET = /\.(?:svg|png|jpe?g|gif|webp|mp4|webm|ico|woff2?)$/i

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname)
}

function isPublicAsset(pathname: string): boolean {
  return PUBLIC_ASSET.test(pathname)
}

function isOpsPath(pathname: string): boolean {
  return pathname.startsWith('/ops')
}

function isClientPath(pathname: string): boolean {
  return (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/request') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/help')
  )
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const user = parseAuthUser(request.cookies.get(AUTH_COOKIE_NAME)?.value)

  if (isPublicAsset(pathname)) {
    return NextResponse.next()
  }

  if (isPublicPath(pathname)) {
    if (user && (pathname === '/login' || pathname === '/signup')) {
      const destination =
        user.role === 'operator' || user.role === 'admin'
          ? '/ops/missions'
          : '/dashboard'
      return NextResponse.redirect(new URL(destination, request.url))
    }
    return NextResponse.next()
  }

  if (!user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isOpsPath(pathname) && user.role === 'client') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (isClientPath(pathname) && (user.role === 'operator' || user.role === 'admin')) {
    return NextResponse.redirect(new URL('/ops/missions', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|webm|ico|woff2?)$).*)',
  ],
}
