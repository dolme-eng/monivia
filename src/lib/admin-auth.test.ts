// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { jwtVerify } from 'jose';
import { ADMIN_COOKIE_MAX_AGE, ADMIN_COOKIE_NAME, signAdminToken } from './admin-auth';

describe('admin-auth', () => {
  const original = process.env.AUTH_SECRET;

  beforeEach(() => {
    process.env.AUTH_SECRET = 'test-secret-not-used-in-production';
  });

  afterEach(() => {
    if (original === undefined) delete process.env.AUTH_SECRET;
    else process.env.AUTH_SECRET = original;
  });

  it('signs an HS256 token the middleware accepts', async () => {
    const token = await signAdminToken({ id: 'user-1', email: 'admin@monivia.it' });
    const { payload, protectedHeader } = await jwtVerify(
      token,
      new TextEncoder().encode(process.env.AUTH_SECRET!)
    );

    expect(protectedHeader.alg).toBe('HS256');
    expect(payload.role).toBe('ADMIN');
    expect(payload.sub).toBe('user-1');
    expect(payload.email).toBe('admin@monivia.it');
    expect(payload.iss).toBe('monivia-vitrine-admin');
    expect(payload.exp! - payload.iat!).toBe(12 * 60 * 60);
  });

  it('fails closed when AUTH_SECRET is missing', async () => {
    delete process.env.AUTH_SECRET;
    await expect(signAdminToken({ id: 'user-1', email: 'admin@monivia.it' })).rejects.toThrow(
      /AUTH_SECRET/
    );
  });

  it('uses the cookie name and lifetime understood by requireAdmin', () => {
    expect(ADMIN_COOKIE_NAME).toBe('authjs.session-token');
    expect(ADMIN_COOKIE_MAX_AGE).toBe(12 * 60 * 60);
  });
});
