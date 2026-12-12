-- Adds the tables the application already uses but no migration created:
--   ContactMessage   (contact/career form submissions)
--   VitrineAuditLog  (admin audit trail for loans/contacts)
-- AuditLog is intentionally NOT used: the bank back-office owns a different
-- "AuditLog" table in this shared database.
--
-- Written with IF NOT EXISTS guards because production was provisioned with
-- `prisma db push`: those tables may already exist there. On a fresh database
-- the statements behave exactly like a regular migration.

-- CreateTable
CREATE TABLE IF NOT EXISTS "ContactMessage" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "oggetto" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "sourcePage" TEXT NOT NULL DEFAULT '/contatti',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

-- NOTE: the bank back-office already owns "AuditLog" (actorId/before/after),
-- so the vitrine's audit table is created as "VitrineAuditLog" — see
-- schema.prisma (@@map). Never merge the two.
CREATE TABLE IF NOT EXISTS "VitrineAuditLog" (
    "id" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" TEXT,
    "adminEmail" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VitrineAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ContactMessage_createdAt_idx" ON "ContactMessage"("createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ContactMessage_email_idx" ON "ContactMessage"("email");

-- Redundant with the unique index on practiceId, but present in schema.prisma —
-- declared here so `prisma migrate diff` reports zero drift.
CREATE INDEX IF NOT EXISTS "LoanApplication_practiceId_idx" ON "LoanApplication"("practiceId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "VitrineAuditLog_entity_entityId_idx" ON "VitrineAuditLog"("entity", "entityId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "VitrineAuditLog_createdAt_idx" ON "VitrineAuditLog"("createdAt");
