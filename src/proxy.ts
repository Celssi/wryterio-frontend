import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE = 'wryterio-firebase-session';
const PROTECTED_PATHS = ['/editor', '/profile'];
const AUTH_PATHS = ['/login', '/register'];

async function sessionIsValid(request: NextRequest): Promise<boolean> {
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  if (!cookie) return false;
  try {
    const response = await fetch(new URL('/api/auth/session', request.url), {
      headers: { cookie: `${SESSION_COOKIE}=${cookie}` },
    });
    return response.ok;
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
