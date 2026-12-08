import { defineConfig } from 'vitest/config';

// Separate Postgres schema for tests (docker compose locally, service container in CI).
const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://teamboard:teamboard@localhost:5432/teamboard?schema=test';


export default defineConfig({
  test: {
    env: { DATABASE_URL: TEST_DATABASE_URL, CORS_ORIGIN: 'http://localhost:5173', LOG_LEVEL: 'silent' },
    globalSetup: './tests/global-setup.ts',
    setupFiles: ['./tests/setup.ts'],
    // All test files share one database schema, so they must not run in parallel.
    fileParallelism: false,
    // Undo vi.spyOn mocks after each test so a mocked Prisma method cannot leak into later tests.
    restoreMocks: true,
  },
});
