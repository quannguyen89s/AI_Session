import { execSync } from 'node:child_process';

export default function setup() {
  // Bring the separate test schema up to date; each test clears the tables itself (tests/setup.ts).
  execSync('npx prisma migrate deploy', {
    env: {
      ...process.env,
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ?? 'postgresql://teamboard:teamboard@localhost:5432/teamboard?schema=test',
    },
    stdio: 'ignore',
  });
}
