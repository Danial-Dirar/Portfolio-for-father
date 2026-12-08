import { NextResponse, type NextRequest } from 'next/server';

/**
 * Sends anyone without a session cookie to the sign-in page before an admin
 * page renders. This is only the quick check: the API verifies the session on
 * every read and save.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === '/admin/login' || request.cookies.has('iqh_admin')) return NextResponse.next();
  const login = new URL('/admin/login', request.url);
  login.searchParams.set('next', pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
