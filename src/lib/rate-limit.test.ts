import { beforeEach, describe, expect, it, vi } from 'vitest';

const kvStore = new Map<string, number>();
vi.mock('@vercel/kv', () => ({
  kv: {
    get: vi.fn((key: string) => Promise.resolve(kvStore.get(key) ?? null)),
    incr: vi.fn((key: string) => {
      const current = kvStore.get(key) ?? 0;
      kvStore.set(key, current + 1);
      return Promise.resolve(current + 1);
    }),
    expire: vi.fn(() => Promise.resolve(true)),
  },
}));

import { checkRateLimit } from './rate-limit';

describe('checkRateLimit', () => {
  beforeEach(() => {
    kvStore.clear();
    vi.clearAllMocks();
  });

  it('counts and blocks once the limit is reached', async () => {
    expect((await checkRateLimit('k', 3, 60_000)).allowed).toBe(true);
    expect((await checkRateLimit('k', 3, 60_000)).allowed).toBe(true);
    expect((await checkRateLimit('k', 3, 60_000)).allowed).toBe(true);
    expect((await checkRateLimit('k', 3, 60_000)).allowed).toBe(false);
  });

  it('does not consume the counter when consume is false', async () => {
    for (let i = 0; i < 5; i++) {
      const result = await checkRateLimit('peek', 3, 60_000, { consume: false });
      expect(result.allowed).toBe(true);
      expect(result.count).toBe(0);
    }
    expect(kvStore.get('peek')).toBeUndefined();
  });

  it('reports the existing count when peeking', async () => {
    await checkRateLimit('mixed', 3, 60_000);
    await checkRateLimit('mixed', 3, 60_000);
    const peeked = await checkRateLimit('mixed', 3, 60_000, { consume: false });
    expect(peeked.count).toBe(2);
    expect(peeked.allowed).toBe(true);
    expect(kvStore.get('mixed')).toBe(2);
  });

  it('blocks a peek once the counter reached the limit', async () => {
    for (let i = 0; i < 3; i++) await checkRateLimit('full', 3, 60_000);
    const peeked = await checkRateLimit('full', 3, 60_000, { consume: false });
    expect(peeked.allowed).toBe(false);
    expect(peeked.count).toBe(3);
  });
});
