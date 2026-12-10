import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { app } from '../src/app';
import { authorization } from './setup';
import { loadConfig } from '../src/config';
import { prisma } from '../src/db';

describe('GET /health', () => {
  it('returns ok when the database answers', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'ok' });
  });

  it('returns 503 when the database is unreachable', async () => {
    vi.spyOn(prisma, '$queryRaw').mockRejectedValueOnce(new Error('connection refused'));
    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'error', db: 'unreachable' });
  });
});

describe('request id', () => {
  it('500 responses carry the same request id as the X-Request-Id header', async () => {
    vi.spyOn(prisma.task, 'findMany').mockRejectedValueOnce(new Error('boom'));
    const res = await request(app).get('/api/tasks').set('Authorization', authorization);
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Internal error', requestId: res.headers['x-request-id'] });
  });
});

describe('loadConfig (fail fast)', () => {
  it('rejects a missing DATABASE_URL with a clear message', () => {
    expect(() => loadConfig({})).toThrow(/DATABASE_URL is required/);
  });

  it('rejects a non-postgres DATABASE_URL without echoing it', () => {
    expect(() => loadConfig({ DATABASE_URL: 'file:./dev.db' })).toThrow(/postgresql:\/\//);
    expect(() => loadConfig({ DATABASE_URL: 'file:./dev.db' })).not.toThrow(/dev\.db/);
  });

  it('applies defaults', () => {
    expect(loadConfig({ DATABASE_URL: 'postgresql://u:p@h:5432/db' })).toMatchObject({ PORT: 3001, LOG_LEVEL: 'info' });
  });
});
