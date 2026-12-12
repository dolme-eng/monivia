import { kv } from '@vercel/kv';

const memoryStore = new Map<string, { count: number; expiresAt: number }>();
let cleanupStarted = false;
function ensureCleanup() {
  if (cleanupStarted) return;
  cleanupStarted = true;
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of memoryStore) {
      if (now > entry.expiresAt) memoryStore.delete(key);
    }
  }, 5 * 60 * 1000);
}

export function getClientIp(req: Request): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown'
  );
}

export type RateLimitOptions = {
  /**
   * When false the counter is only READ, never incremented. Used for the
   * pre-flight check of a login route: a successful login must not consume
   * the failure quota of the caller.
   */
  consume?: boolean;
};

export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  options: RateLimitOptions = {},
): Promise<{ allowed: boolean; count: number }> {
  const consume = options.consume !== false;
  try {
    if (!consume) {
      const current = await kv.get(key);
      const count = typeof current === 'number' ? current : 0;
      return { allowed: count < limit, count };
    }
    const count = await kv.incr(key);
    if (count === 1) {
      await kv.expire(key, Math.ceil(windowMs / 1000));
    }
    return { allowed: count <= limit, count };
  } catch {
    ensureCleanup();
    const now = Date.now();
    const entry = memoryStore.get(key);
    if (!entry || now > entry.expiresAt) {
      if (!consume) return { allowed: true, count: 0 };
      memoryStore.set(key, { count: 1, expiresAt: now + windowMs });
      return { allowed: true, count: 1 };
    }
    if (!consume) {
      return { allowed: entry.count < limit, count: entry.count };
    }
    entry.count += 1;
    return { allowed: entry.count <= limit, count: entry.count };
  }
}
