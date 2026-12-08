import { defineConfig } from 'vitest/config';


export default defineConfig({
  test: {
    env: { DATABASE_URL: 'file:./test.db', CORS_ORIGIN: 'http://localhost:5173' },
    globalSetup: './tests/global-setup.ts',
    setupFiles: ['./tests/setup.ts'],
    // All test files share one SQLite file, so they must not run in parallel.
    fileParallelism: false,
    // Undo vi.spyOn mocks after each test so a mocked Prisma method cannot leak into later tests.
    restoreMocks: true,
  },
});
