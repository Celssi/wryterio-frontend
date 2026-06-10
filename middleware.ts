import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE = 'wryterio-firebase-session';
const PROTECTED_PATHS = ['/editor', '/profile'];
const AUTH_PATHS = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === '/' && hasSession) {
    return NextResponse.redirect(new URL('/editor', request.url));
  }

  if (PROTECTED_PATHS.some(path => pathname.startsWith(path)) && !hasSession) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (AUTH_PATHS.some(path => pathname.startsWith(path)) && hasSession) {
    return NextResponse.redirect(new URL('/editor', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/editor/:path*', '/profile/:path*', '/login', '/register'],
};
