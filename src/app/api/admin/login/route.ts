import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { ADMIN_COOKIE_MAX_AGE, ADMIN_COOKIE_NAME, signAdminToken } from '@/lib/admin-auth';
import { verifyCsrfToken } from '@/lib/csrf';
import { checkOrigin } from '@/lib/origin';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const loginSchema = z.object({
  email: z.string().email('Email non valida').max(254).trim().toLowerCase(),
  password: z.string().min(1, 'Password richiesta').max(128),
});

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

let dummyHash: string | null = null;
function getDummyHash(): string {
  if (!dummyHash) {
    dummyHash = bcrypt.hashSync(randomBytes(16).toString('hex'), 12);
  }
  return dummyHash;
}

type LockoutRow = {
  failedAttempts: number;
  lockedUntil: Date | null;
};

export async function POST(req: Request) {
  if (!process.env.AUTH_SECRET) {
    console.error('[admin-login] AUTH_SECRET is not set; refusing to issue tokens');
    return NextResponse.json({ error: 'Configurazione di sicurezza mancante' }, { status: 500 });
  }

  try {
    const csrfToken = req.headers.get('x-csrf-token');
    if (!verifyCsrfToken(csrfToken)) {
      return NextResponse.json({ error: 'Token CSRF non valido' }, { status: 403 });
    }

    const contentType = req.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      return NextResponse.json({ error: 'Content-Type non valido' }, { status: 415 });
    }

    // Independent of the CSRF token: the token can be read by any same-origin
    // page, the Origin header cannot be forged by a browser script.
    if (!checkOrigin(req)) {
      return NextResponse.json({ error: 'Origine non autorizzata' }, { status: 403 });
    }

    const ip = getClientIp(req);
    const ipKey = `admin-login:ip:${ip}`;
    // Peek first: only a failed attempt must consume the failure quota, so a
    // legitimate administrator is never locked out by successful logins.
    const rl = await checkRateLimit(ipKey, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS, { consume: false });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Troppi tentativi. Riprova tra qualche minuto.' },
        { status: 429, headers: { 'Retry-After': '900' } }
      );
    }
    const consumeIpQuota = () => checkRateLimit(ipKey, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);

    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dati non validi' }, { status: 400 });
    }
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.role !== 'ADMIN' || !user.hashedPassword) {
      // Same-cost compare against a generated dummy hash: a missing account
      // must take as long as a wrong password.
      try {
        await bcrypt.compare('dummy_password_never_matches', getDummyHash());
      } catch {
        /* timing mitigation only */
      }
      await consumeIpQuota();
      return NextResponse.json({ error: 'Credenziali non valide' }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.hashedPassword);
    if (!valid) {
      await consumeIpQuota();

      // An active lock is never extended by a wrong guess: it expires on its
      // own. Re-arming it here would let anyone keep the admin locked out
      // for as long as they keep guessing.
      const alreadyLocked = !!user.lockedUntil && user.lockedUntil > new Date();
      if (!alreadyLocked) {
        // The counter is incremented AND the lock is decided by the database,
        // in a single statement. Deciding from the value read before the
        // write let two simultaneous failures both believe they were the
        // fourth one: the counter reached the limit but the lock was never
        // written, so the account stayed open.
        const rows = await prisma.$queryRaw<LockoutRow[]>`
          UPDATE "User"
          SET "failedAttempts" = "failedAttempts" + 1,
              "lockedUntil" = CASE
                WHEN "failedAttempts" + 1 >= ${MAX_FAILED_ATTEMPTS}::int
                  THEN NOW() + (${LOCKOUT_DURATION_MS}::double precision * INTERVAL '1 millisecond')
                ELSE "lockedUntil"
              END,
              "updatedAt" = NOW()
          WHERE id = ${user.id}
            AND ("lockedUntil" IS NULL OR "lockedUntil" < NOW())
          RETURNING "failedAttempts", "lockedUntil"
        `;
        const row = rows?.[0];
        if (row && row.failedAttempts >= MAX_FAILED_ATTEMPTS) {
          return NextResponse.json(
            { error: 'Troppi tentativi falliti. Account bloccato per 15 minuti.' },
            { status: 429 }
          );
        }
      }
      return NextResponse.json({ error: 'Credenziali non valide' }, { status: 401 });
    }

    // Password proven: it is safe to explain the account state.
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remaining = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      return NextResponse.json(
        { error: `Account bloccato per troppi tentativi falliti. Riprova tra ${remaining} minuti.` },
        { status: 429 }
      );
    }

    if (user.failedAttempts > 0 || user.lockedUntil) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failedAttempts: 0, lockedUntil: null },
      });
    }

    const token = await signAdminToken({ id: user.id, email: user.email });
    const response = NextResponse.json(
      { success: true },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: ADMIN_COOKIE_MAX_AGE,
    });
    return response;
  } catch (err) {
    console.error('[admin-login]', err);
    return NextResponse.json({ error: 'Errore interno' }, { status: 500 });
  }
}
