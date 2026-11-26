import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Testlar alohida bazada: har ishga tushishda qaytadan yaratiladi va seed qilinadi.
    globalSetup: './test/global-setup.ts',
    env: {
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
      SEED_PASSWORD: 'sharshara123',
    },
    fileParallelism: false,
  },
});
