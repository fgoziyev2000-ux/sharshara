/**
 * Production ishga tushganda: baza bo'sh bo'lsa (bitta ham xodim yo'q) — boshlang'ich seed.
 * Ma'lumot bor bo'lsa hech narsa qilmaydi, shuning uchun har deploy'da xavfsiz.
 */
import { spawnSync } from 'node:child_process';
import { prisma } from '../src/db.ts';

const users = await prisma.user.count();
await prisma.$disconnect();
if (users > 0) {
  console.log(`Baza tayyor (${users} ta xodim) — seed o‘tkazib yuborildi.`);
} else {
  console.log('Baza bo‘sh — boshlang‘ich seed ishga tushirilmoqda…');
  const r = spawnSync('npx tsx prisma/seed.ts', { stdio: 'inherit', shell: true });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
