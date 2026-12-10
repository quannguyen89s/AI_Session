import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { authorization } from './setup';

async function createTask(body: Record<string, unknown> = { title: 'Write PRD draft', assignee: 'Lan' }) {
  const res = await request(app).post('/api/tasks').set('Authorization', authorization).send(body);
  expect(res.status).toBe(201);
  return res.body;
}

describe('POST /api/tasks', () => {
  it('returns 400 "Title is required" when title is empty', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Title is required');
  });

  it('returns 400 when title is longer than 80 characters', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', authorization).send({ title: 'x'.repeat(81) });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Title must be at most 80 characters');
  });

  it('creates a task with status "todo" and trims fields', async () => {
    const task = await createTask({ title: '  Write PRD draft ', assignee: ' Lan ' });
    expect(task).toMatchObject({ id: expect.any(Number), title: 'Write PRD draft', assignee: 'Lan', status: 'todo' });
  });

  it('stores an empty assignee as null', async () => {
    const task = await createTask({ title: 'Unowned task', assignee: '' });
    expect(task.assignee).toBeNull();
  });
});

describe('GET /api/tasks', () => {
  it('lists tasks newest first', async () => {
    await createTask({ title: 'First' });
    await createTask({ title: 'Second' });
    const res = await request(app).get('/api/tasks').set('Authorization', authorization);
    expect(res.status).toBe(200);
    expect(res.body.map((t: { title: string }) => t.title)).toEqual(['Second', 'First']);
  });

  it('returns 404 for an unknown id and 400 for a non-numeric id', async () => {
    expect((await request(app).get('/api/tasks/9999').set('Authorization', authorization)).status).toBe(404);
    expect((await request(app).get('/api/tasks/abc').set('Authorization', authorization)).status).toBe(400);
  });
});

describe('PUT /api/tasks/:id', () => {
  it('updates the title and keeps the status', async () => {
    const task = await createTask();
    await request(app).patch(`/api/tasks/${task.id}/status`).set('Authorization', authorization).send({ status: 'doing' });
    const res = await request(app).put(`/api/tasks/${task.id}`).set('Authorization', authorization).send({ title: 'Write PRD v1' });
    expect(res.status).toBe(200);
    const stored = await request(app).get(`/api/tasks/${task.id}`).set('Authorization', authorization);
    expect(stored.body).toMatchObject({ title: 'Write PRD v1', status: 'doing' });
  });

  it('returns 404 when the task does not exist', async () => {
    const res = await request(app).put('/api/tasks/9999').set('Authorization', authorization).send({ title: 'Nope' });
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/tasks/:id/status', () => {
  it('moves a task to another column', async () => {
    const task = await createTask();
    const res = await request(app).patch(`/api/tasks/${task.id}/status`).set('Authorization', authorization).send({ status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('done');
  });

  it('rejects an unknown status and leaves the task unchanged', async () => {
    const task = await createTask();
    const res = await request(app).patch(`/api/tasks/${task.id}/status`).set('Authorization', authorization).send({ status: 'archived' });
    expect(res.status).toBe(400);
    const stored = await request(app).get(`/api/tasks/${task.id}`).set('Authorization', authorization);
    expect(stored.body.status).toBe('todo');
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes a task so that it can no longer be fetched', async () => {
    const task = await createTask();
    const res = await request(app).delete(`/api/tasks/${task.id}`).set('Authorization', authorization);
    expect(res.status).toBe(204);
    expect((await request(app).get(`/api/tasks/${task.id}`).set('Authorization', authorization)).status).toBe(404);
  });

  it('returns 404 when deleting an unknown task', async () => {
    expect((await request(app).delete('/api/tasks/9999').set('Authorization', authorization)).status).toBe(404);
  });
});
