import { adminAuth } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE = 'wryterio-firebase-session';
const PROTECTED_PATHS = ['/editor', '/profile'];
const AUTH_PATHS = ['/login', '/register'];

async function sessionIsValid(request: NextRequest): Promise<boolean> {
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  if (!cookie) return false;
  try {
    // Verify here rather than calling our own API: behind Cloud Run request.url is
    // https://0.0.0.0:3000, but the container only speaks plain HTTP.
    await adminAuth.verifySessionCookie(cookie, true);
    return true;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = await sessionIsValid(request);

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
