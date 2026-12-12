import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { verifyCsrfToken } from '@/lib/csrf';
import { prisma } from '@/lib/prisma';

type Params = { params: Promise<{ id: string }> };

export async function DELETE(req: NextRequest, { params }: Params) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
  }

  const csrfToken = req.headers.get('x-csrf-token');
  if (!verifyCsrfToken(csrfToken)) {
    return NextResponse.json({ error: 'CSRF non valido' }, { status: 403 });
  }

  try {
    const { id } = await params;

    const existing = await prisma.contactMessage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Messaggio non trovato' }, { status: 404 });
    }

    const adminEmail = admin.email || admin.userId || 'Admin';

    await prisma.$transaction([
      prisma.auditLog.create({
        data: {
          entity: 'ContactMessage',
          entityId: id,
          action: `DELETE:${existing.oggetto}`,
          details: `Eliminato messaggio "${existing.oggetto}" da ${existing.nome} (${existing.email})`,
          adminEmail,
        },
      }),
      prisma.contactMessage.delete({ where: { id } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin contact delete error:', error);
    return NextResponse.json({ error: 'Errore interno' }, { status: 500 });
  }
}
