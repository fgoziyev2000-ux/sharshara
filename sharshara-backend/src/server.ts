import 'dotenv/config';
import { buildApp } from './app.ts';
import { prisma } from './db.ts';

const app = await buildApp({ logger: true });
const port = Number(process.env.PORT ?? 3000);

try {
  await app.listen({ port, host: process.env.HOST ?? '127.0.0.1' });
} catch (err) {
  app.log.error(err);
  await prisma.$disconnect();
  process.exit(1);
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    await app.close();
    await prisma.$disconnect();
    process.exit(0);
  });
}
