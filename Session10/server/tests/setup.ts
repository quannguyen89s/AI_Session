import { afterAll, beforeEach } from 'vitest';
import { newSession } from '../src/auth';
import { prisma } from '../src/db';

export let authorization: string;

beforeEach(async () => {
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();
  const { token, data } = newSession();
  await prisma.user.create({
    data: { username: 'api-fixture', passwordHash: 'fixture', sessions: { create: data } },
  });
  authorization = `Bearer ${token}`;
});

afterAll(async () => {
  await prisma.$disconnect();
});
