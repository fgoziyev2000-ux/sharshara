/**
 * Prisma migratsiyalarini libsql/Turso bazasiga qo'llaydi.
 * (`prisma migrate deploy` masofaviy libsql:// manzilini qo'llab-quvvatlamaydi.)
 * Qo'llangan migratsiyalar `_prisma_migrations` jadvalida belgilanadi, shuning uchun
 * qayta ishga tushirish xavfsiz. Lokal file: bazada ham ishlaydi.
 */
import 'dotenv/config';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createClient } from '@libsql/client';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL o‘rnatilmagan');
const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });

await db.execute(`CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "checksum" TEXT NOT NULL,
  "finished_at" DATETIME,
  "migration_name" TEXT NOT NULL,
  "logs" TEXT,
  "rolled_back_at" DATETIME,
  "started_at" DATETIME NOT NULL DEFAULT current_timestamp,
  "applied_steps_count" INTEGER UNSIGNED NOT NULL DEFAULT 0
)`);

const done = new Set((await db.execute('SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL')).rows.map((r) => String(r.migration_name)));
const dir = 'prisma/migrations';
const pending = readdirSync(dir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !done.has(d.name))
  .map((d) => d.name)
  .sort();

for (const name of pending) {
  const sql = readFileSync(join(dir, name, 'migration.sql'), 'utf8');
  console.log(`→ ${name}`);
  await db.executeMultiple(sql);
  await db.execute({
    sql: 'INSERT INTO _prisma_migrations (id, checksum, finished_at, migration_name, applied_steps_count) VALUES (?, ?, current_timestamp, ?, 1)',
    args: [crypto.randomUUID(), String(sql.length), name],
  });
}
console.log(pending.length ? `${pending.length} ta migratsiya qo‘llandi.` : 'Baza yangi, migratsiya kerak emas.');
db.close();
