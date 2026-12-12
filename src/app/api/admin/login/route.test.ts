// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  findUser: vi.fn(),
  updateUser: vi.fn(),
  queryRaw: vi.fn(),
  checkRateLimit: vi.fn(),
  compare: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: h.findUser, update: h.updateUser, updateMany: vi.fn() },
    $queryRaw: h.queryRaw,
  },
}));

vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: h.checkRateLimit,
  getClientIp: () => '203.0.113.10',
}));

vi.mock('@/lib/csrf', () => ({ verifyCsrfToken: () => true }));

vi.mock('bcryptjs', () => ({
  default: { compare: h.compare, hashSync: () => 'dummy-hash' },
}));

process.env.AUTH_SECRET = 'vitrine-admin-login-test-secret-with-entropy';
const { POST } = await import('./route');

const ADMIN = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'admin@monivia.it',
  hashedPassword: 'stored-hash',
  nome: 'Admin',
  cognome: 'Monivia',
  role: 'ADMIN',
  failedAttempts: 0,
  lockedUntil: null as Date | null,
};

function makeRequest(options: { origin?: string; email?: string; password?: string } = {}) {
  const { origin = 'https://www.monivia.it', email = ADMIN.email, password = 'Secret123!' } = options;
  return new Request('https://www.monivia.it/api/admin/login', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-csrf-token': 'valid',
      origin,
      host: 'www.monivia.it',
    },
    body: JSON.stringify({ email, password }),
  });
}

describe('POST /api/admin/login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.checkRateLimit.mockResolvedValue({ allowed: true, count: 0 });
    h.compare.mockResolvedValue(false);
    h.findUser.mockResolvedValue({ ...ADMIN });
    h.queryRaw.mockResolvedValue([{ failedAttempts: 1, lockedUntil: null }]);
    h.updateUser.mockResolvedValue({});
  });

  it('rejects a request coming from a foreign origin', async () => {
    const response = await POST(makeRequest({ origin: 'https://evil.example' }));
    expect(response.status).toBe(403);
    expect(h.findUser).not.toHaveBeenCalled();
  });

  it('accepts a request from the production origin', async () => {
    h.compare.mockResolvedValue(true);
    const response = await POST(makeRequest());
    expect(response.status).toBe(200);
  });

  it('does not consume the IP failure quota on a successful login', async () => {
    h.compare.mockResolvedValue(true);
    await POST(makeRequest());
    const consumingCalls = h.checkRateLimit.mock.calls.filter(([, , , options]) => options?.consume !== false);
    expect(consumingCalls).toHaveLength(0);
  });

  it('consumes the IP failure quota on a wrong password', async () => {
    await POST(makeRequest());
    const consumingCalls = h.checkRateLimit.mock.calls.filter(([, , , options]) => options?.consume !== false);
    expect(consumingCalls.length).toBeGreaterThan(0);
  });

  it('locks the account when the atomic counter reaches the limit', async () => {
    h.findUser.mockResolvedValue({ ...ADMIN, failedAttempts: 4 });
    h.queryRaw.mockResolvedValue([{ failedAttempts: 5, lockedUntil: new Date(Date.now() + 900_000) }]);

    const response = await POST(makeRequest());
    expect(response.status).toBe(429);
    expect(h.queryRaw).toHaveBeenCalledTimes(1);
  });

  it('locks the account even when the counter read before the write was stale', async () => {
    // The in-memory row still says 3 failures: a concurrent request already
    // pushed the database counter to the limit. The decision must come from
    // the atomic update, not from the stale snapshot.
    h.findUser.mockResolvedValue({ ...ADMIN, failedAttempts: 3 });
    h.queryRaw.mockResolvedValue([{ failedAttempts: 5, lockedUntil: new Date(Date.now() + 900_000) }]);

    const response = await POST(makeRequest());
    expect(response.status).toBe(429);
  });

  it('does not extend an active lock when the password is wrong', async () => {
    h.findUser.mockResolvedValue({ ...ADMIN, failedAttempts: 5, lockedUntil: new Date(Date.now() + 900_000) });

    const response = await POST(makeRequest());
    expect(response.status).toBe(401);
    expect(h.queryRaw).not.toHaveBeenCalled();
    expect(h.updateUser).not.toHaveBeenCalled();
  });

  it('reports the lockout once the password is proven correct', async () => {
    h.compare.mockResolvedValue(true);
    h.findUser.mockResolvedValue({ ...ADMIN, failedAttempts: 5, lockedUntil: new Date(Date.now() + 900_000) });

    const response = await POST(makeRequest());
    expect(response.status).toBe(429);
    const body = await response.json();
    expect(body.error).toMatch(/bloccato/i);
  });

  it('returns a generic error for an unknown account', async () => {
    h.findUser.mockResolvedValue(null);
    const response = await POST(makeRequest({ email: 'ghost@monivia.it' }));
    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body.error).toBe('Credenziali non valide');
  });
});
