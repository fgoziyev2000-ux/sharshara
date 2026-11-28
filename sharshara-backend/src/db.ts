import 'dotenv/config';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from './generated/prisma/client.ts';

/**
 * Lokal: DATABASE_URL="file:./dev.db".
 * Production (Turso): DATABASE_URL="libsql://<db>.turso.io" + DATABASE_AUTH_TOKEN.
 */
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL o‘rnatilmagan (.env faylini tekshiring)');

export const prisma = new PrismaClient({
  adapter: new PrismaLibSql({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined }),
});
