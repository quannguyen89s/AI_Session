import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { prisma } from './db';

declare global {
  namespace Express {
    interface Locals {
      session: { tokenHash: string; user: { id: number; username: string } };
    }
  }
}

export const publicUser = { id: true, username: true } as const;
const SESSION_TTL = 12 * 60 * 60 * 1000;

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 2 ** 16, r: 8, p: 2, maxmem: 80 * 1024 * 1024 }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt);
  return `${salt}:${key.toString('hex')}`;
}

const dummyPasswordHash = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

export async function verifyPassword(password: string, passwordHash = dummyPasswordHash) {
  const [salt, expected] = passwordHash.split(':');
  return timingSafeEqual(await deriveKey(password, salt), Buffer.from(expected, 'hex'));
}

function digest(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function newSession() {
  const token = randomBytes(32).toString('base64url');
  return { token, data: { tokenHash: digest(token), expiresAt: new Date(Date.now() + SESSION_TTL) } };
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  const token = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(req.get('Authorization') ?? '')?.[1];
  const session = token && await prisma.session.findUnique({
    where: { tokenHash: digest(token), expiresAt: { gt: new Date() } },
    select: { tokenHash: true, user: { select: publicUser } },
  });
  if (!session) {
    res.status(401).json({ error: 'Sign in to use Team Board' });
    return;
  }
  res.locals.session = session;
  next();
};
