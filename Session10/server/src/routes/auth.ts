import { Prisma } from '@prisma/client';
import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { hashPassword, newSession, publicUser, requireAuth, verifyPassword } from '../auth';
import { prisma } from '../db';

export const authRouter = Router();

const credentials = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_-]{3,24}$/, 'Use 3–24 letters, numbers, underscores or hyphens'),
  password: z.string().min(12, 'Use at least 12 characters for your password').max(128),
});

// Bound expensive password work per process and limit repeated attempts from one client.
const windowMs = 60_000;
const attempts = new Map<string, number>();
let windowEndsAt = 0;
let inFlight = 0;

function withCredentials(handler: (input: z.infer<typeof credentials>, res: Response) => Promise<void>) {
  return async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const parsed = credentials.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }
    const now = Date.now();
    if (now >= windowEndsAt) {
      attempts.clear();
      windowEndsAt = now + windowMs;
    }
    const ip = req.ip ?? 'unknown';
    const count = attempts.get(ip) ?? 0;
    if (count >= 40 || inFlight >= 3 || attempts.size >= 1_000) {
      res.setHeader('Retry-After', count >= 40 ? String(Math.ceil((windowEndsAt - now) / 1000)) : '2');
      res.status(429).json({ error: 'Too many attempts. Wait a moment and try again.' });
      return;
    }
    attempts.set(ip, count + 1);
    inFlight += 1;
    try {
      await handler(parsed.data, res);
    } finally {
      inFlight -= 1;
    }
  };
}

authRouter.post('/signup', withCredentials(async ({ username, password }, res) => {
  const passwordHash = await hashPassword(password);
  const { token, data } = newSession();
  try {
    const user = await prisma.user.create({
      data: { username, passwordHash, sessions: { create: data } },
      select: publicUser,
    });
    res.status(201).json({ user, token });
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error;
    res.status(409).json({ error: 'That username is already taken' });
  }
}));

authRouter.post('/login', withCredentials(async ({ username, password }, res) => {
  const account = await prisma.user.findUnique({ where: { username } });
  const valid = await verifyPassword(password, account?.passwordHash);
  if (!account || !valid) {
    res.status(401).json({ error: 'Incorrect username or password' });
    return;
  }
  const { token, data } = newSession();
  await prisma.$transaction([
    prisma.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    prisma.session.create({ data: { ...data, userId: account.id } }),
  ]);
  res.json({ user: { id: account.id, username: account.username }, token });
}));

authRouter.get('/me', requireAuth, (_req, res) => {
  res.json(res.locals.session.user);
});

authRouter.post('/logout', requireAuth, async (_req, res) => {
  await prisma.session.deleteMany({ where: { tokenHash: res.locals.session.tokenHash } });
  res.status(204).end();
});
