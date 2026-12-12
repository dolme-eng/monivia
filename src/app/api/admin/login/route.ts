import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { ADMIN_COOKIE_MAX_AGE, ADMIN_COOKIE_NAME, signAdminToken } from '@/lib/admin-auth';
import { verifyCsrfToken } from '@/lib/csrf';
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

    const ip = getClientIp(req);
    const rl = await checkRateLimit(`admin-login:ip:${ip}`, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Troppi tentativi. Riprova tra qualche minuto.' },
        { status: 429, headers: { 'Retry-After': '900' } }
      );
    }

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
      return NextResponse.json({ error: 'Credenziali non valide' }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.hashedPassword);
    if (!valid) {
      const reachedLimit = user.failedAttempts + 1 >= MAX_FAILED_ATTEMPTS;
      await prisma.user.updateMany({
        where: { id: user.id },
        data: {
          failedAttempts: { increment: 1 },
          ...(reachedLimit ? { lockedUntil: new Date(Date.now() + LOCKOUT_DURATION_MS) } : {}),
        },
      });
      return NextResponse.json(
        reachedLimit
          ? { error: "Troppi tentativi falliti. Account bloccato per 15 minuti." }
          : { error: 'Credenziali non valide' },
        { status: reachedLimit ? 429 : 401 }
      );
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
