import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:5173' },
  webServer: [
    {
      // Fresh E2E database on every run, separate from dev.db.
      command: 'npm run e2e:server -w server',
      url: 'http://localhost:3001/api/tasks',
      env: { DATABASE_URL: 'file:./e2e.db', PORT: '3001' },
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -w client',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
