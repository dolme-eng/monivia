import { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export interface AdminPayload {
  role?: string;
  userId?: string;
  email?: string;
}

export async function requireAdmin(req: NextRequest): Promise<AdminPayload | null> {
  const token = req.cookies.get('authjs.session-token')?.value
    || req.cookies.get('__Secure-authjs.session-token')?.value;
  if (!token) return null;
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    // Without a secret we cannot verify anything — fail closed, never open.
    console.error('[auth] AUTH_SECRET is not set; refusing to verify admin tokens');
    return null;
  }
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ['HS256'],
    });
    if (payload.role !== 'ADMIN') return null;
    return payload as AdminPayload;
  } catch {
    return null;
  }
}
