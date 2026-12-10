import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { authorization } from './setup';

// US-05 – Priority (written before the implementation)
describe('US-05 priority', () => {
  it('defaults to "medium"', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'No priority given' });
    expect(res.status).toBe(201);
    expect(res.body.priority).toBe('medium');
  });

  it('saves a given priority and can change it with PUT', async () => {
    const created = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'Fix login', priority: 'high' });
    expect(created.body.priority).toBe('high');
    const updated = await request(app).put(`/api/tasks/${created.body.id}`).set('Authorization', authorization).send({ title: 'Fix login', priority: 'low' });
    expect(updated.status).toBe(200);
    expect(updated.body.priority).toBe('low');
  });

  it('rejects an unknown priority with 400', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'Urgent thing', priority: 'urgent' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/priority/i);
  });
});
