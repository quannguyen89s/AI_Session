import { afterAll, beforeEach } from 'vitest';
import { prisma } from '../src/db';

beforeEach(async () => {
  await prisma.task.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
