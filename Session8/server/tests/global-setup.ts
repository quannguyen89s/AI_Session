import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';

export default function setup() {
  // Fresh, separate test database: delete the file, then apply all migrations.
  rmSync(join(__dirname, '../prisma/test.db'), { force: true });
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'ignore',
  });
}
