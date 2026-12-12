import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME } from '@/lib/admin-auth';
import { verifyCsrfToken } from '@/lib/csrf';

export async function POST(req: Request) {
  const csrfToken = req.headers.get('x-csrf-token');
  if (!verifyCsrfToken(csrfToken)) {
    return NextResponse.json({ error: 'Token CSRF non valido' }, { status: 403 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
