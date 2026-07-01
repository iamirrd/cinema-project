import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

const protectedRoutes = ['/showtimes', '/profile'];
const adminRoutes = ['/admin'];

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Strip locale prefix to check the real path
  const pathnameWithoutLocale = pathname.replace(/^\/(en|fa)/, '') || '/';

  const isProtected = protectedRoutes.some(r => pathnameWithoutLocale.startsWith(r));
  const isAdmin = adminRoutes.some(r => pathnameWithoutLocale.startsWith(r));

  if (isProtected || isAdmin) {
    const accessToken = request.cookies.get('access_token')?.value;

    if (!accessToken) {
      const locale = pathname.match(/^\/(en|fa)/)?.[1] ?? routing.defaultLocale;
      return NextResponse.redirect(new URL(`/${locale}/auth/login`, request.url));
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
