import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';

/** Test bazasini noldan yaratadi va seed qiladi. */
export default function setup() {
  const env = {
    ...process.env,
    DATABASE_URL: 'file:./test.db',
    JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
    SEED_PASSWORD: 'sharshara123',
  };
  rmSync('test.db', { force: true });
  execSync('npx prisma migrate deploy', { env, stdio: 'inherit' });
  execSync('npx tsx prisma/seed.ts', { env, stdio: 'inherit' });
}
