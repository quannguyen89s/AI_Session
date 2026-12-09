import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { authorization } from './setup';

// US-04 – Due dates (written before the implementation)
describe('US-04 due date', () => {
  it('saves a valid due date and returns it as YYYY-MM-DD', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'Submit report', dueDate: '2026-10-01' });
    expect(res.status).toBe(201);
    expect(res.body.dueDate).toBe('2026-10-01');
  });

  it('defaults to no due date', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'No deadline' });
    expect(res.status).toBe(201);
    expect(res.body.dueDate).toBeNull();
  });

  it.each(['2026-02-30', 'not-a-date', '01/10/2026'])('rejects invalid due date %s with 400', async (dueDate) => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'Bad date', dueDate });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/dueDate/);
  });

  it('can clear the due date with PUT', async () => {
    const created = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'Submit report', dueDate: '2026-10-01' });
    const res = await request(app).put(`/api/tasks/${created.body.id}`).set('Authorization', authorization).send({ title: 'Submit report', dueDate: null });
    expect(res.status).toBe(200);
    expect(res.body.dueDate).toBeNull();
  });
});
