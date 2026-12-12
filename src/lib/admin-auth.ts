import { SignJWT } from 'jose';

const ADMIN_TOKEN_TTL = '12h';

export function getAuthSecret(): Uint8Array | null {
  const secret = process.env.AUTH_SECRET;
  return secret ? new TextEncoder().encode(secret) : null;
}

/**
 * Mints the cookie token consumed by `middleware.ts` and `requireAdmin`.
 * The bank back-office uses the same cookie name, but its token lives on its
 * own host — this one is only valid on the vitrine domain.
 */
export async function signAdminToken(user: { id: string; email: string }): Promise<string> {
  const secret = getAuthSecret();
  if (!secret) {
    throw new Error('AUTH_SECRET is not set');
  }
  return new SignJWT({ role: 'ADMIN', email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setIssuer('monivia-vitrine-admin')
    .setExpirationTime(ADMIN_TOKEN_TTL)
    .sign(secret);
}

export const ADMIN_COOKIE_NAME = 'authjs.session-token';
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 12;
