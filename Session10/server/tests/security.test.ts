import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { app } from '../src/app';
import { authorization } from './setup';
import { prisma } from '../src/db';

// Session 7 regression tests – one per fixed finding (see docs/security-report.md)
describe('S7-1 no internal details in error responses', () => {
  it('returns a generic 500 without the internal message or stack', async () => {
    vi.spyOn(prisma.task, 'findMany').mockRejectedValueOnce(new Error('db at /srv/secret/path failed'));
    const res = await request(app).get('/api/tasks').set('Authorization', authorization);
    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({ error: 'Internal error' });
    expect(JSON.stringify(res.body)).not.toMatch(/secret/);
  });

  it('returns 413 "Request body too large" for a body over the 100 kB limit', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'Big', description: 'x'.repeat(200_000) });
    expect(res.status).toBe(413);
    expect(res.body).toEqual({ error: 'Request body too large' });
  });

  it('returns a generic 400 for malformed JSON', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid JSON body' });
  });
});

describe('S7-2 strict task id parsing', () => {
  it.each(['99999999999999999999', '2147483648', '1e3', '0', '-1', '12abc'])('rejects id %s with 400', async (id) => {
    const res = await request(app).get(`/api/tasks/${id}`).set('Authorization', authorization);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid task id' });
  });
});

describe('S7-3 CORS allows only the configured frontend origin', () => {
  it('does not send CORS headers to an unknown origin', async () => {
    const res = await request(app).get('/api/tasks').set('Authorization', authorization).set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('allows the configured origin', async () => {
    const res = await request(app).get('/api/tasks').set('Authorization', authorization).set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });
});
