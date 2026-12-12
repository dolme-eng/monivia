import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { isUnknownContentPath } from '@/lib/content-paths';

// Route used to serve a real 404 status. The app has no `/404` route: the
// request is therefore handled by the framework's "route not found" path,
// which renders `app/not-found.tsx` with the HTTP status 404.
const NOT_FOUND_ROUTE = '/404';

const AUTH_SECRET = process.env.AUTH_SECRET;
if (!AUTH_SECRET) {
  console.error('[SECURITY] AUTH_SECRET non configurato — le route admin non saranno protette');
}

async function getSession(req: NextRequest) {
  const token = req.cookies.get('authjs.session-token')?.value
    || req.cookies.get('__Secure-authjs.session-token')?.value;
  if (!token || !AUTH_SECRET) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(AUTH_SECRET), {
      algorithms: ['HS256'],
    });
    return payload as { role?: string; userId?: string };
  } catch {
    return null;
  }
}

function generateNonce(): string {
  return Buffer.from(crypto.randomUUID()).toString('base64');
}

function buildCSP(nonce: string): string {
  const isDev = process.env.NODE_ENV === 'development';

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob: https://www.google-analytics.com",
    "connect-src 'self' https://www.google-analytics.com https://www.googletagmanager.com https://analytics.google.com",
    "manifest-src 'self' https://vercel.com",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  return directives.join('; ');
}

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/admin')) {
    const session = await getSession(req);
    const onLoginPage = pathname === '/admin/login';
    if (onLoginPage) {
      // Already authenticated: keep the login page out of the way.
      if (session?.role === 'ADMIN') {
        return NextResponse.redirect(new URL('/admin', req.url));
      }
    } else if (!session || session.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
  }

  const nonce = generateNonce();
  const csp = buildCSP(nonce);

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-nonce', nonce);

  // An unknown slug must answer with a real 404 status. The content routes
  // are rendered dynamically, so `notFound()` inside the page would be
  // streamed with an HTTP 200 (soft 404). Rewriting to the 404 route lets
  // Next.js render the not-found page and set the status before flushing.
  const response = isUnknownContentPath(pathname)
    ? NextResponse.rewrite(new URL(NOT_FOUND_ROUTE, req.url), {
        request: { headers: requestHeaders },
        status: 404,
      })
    : NextResponse.next({
        request: { headers: requestHeaders },
      });

  response.headers.set('Content-Security-Policy', csp);

  return response;
}

export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
