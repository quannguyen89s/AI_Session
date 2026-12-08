import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:5173' },
  webServer: [
    {
      // Separate Postgres schema for E2E, migrated on start.
      command: 'npm run e2e:server -w server',
      url: 'http://localhost:3001/health',
      env: {
        DATABASE_URL:
          process.env.E2E_DATABASE_URL ?? 'postgresql://teamboard:teamboard@localhost:5432/teamboard?schema=e2e',
        PORT: '3001',
        LOG_LEVEL: 'warn',
      },
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -w client',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
