import { defineConfig } from '@prisma/config';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  datasource: {
    // Migrations need a session-mode connection: the transaction-mode pooler
    // (pgbouncer, port 6543) breaks them. Prefer DIRECT_URL (5432) and fall
    // back to DATABASE_URL for environments that only set that one.
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
});
