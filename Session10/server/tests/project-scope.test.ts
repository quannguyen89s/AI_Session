import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { app } from '../src/app';
import { prisma } from '../src/db';

const password = 'test-only passphrase';
const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

async function signUp(username: string) {
  const response = await request(app).post('/api/auth/signup').send({ username, password });
  expect(response.status).toBe(201);
  return response.body;
}

it('requires a session, verifies passwords and revokes the token on sign out', async () => {
  expect((await request(app).get('/api/tasks')).status).toBe(401);
  const { token, user } = await signUp('Lan');
  expect(user).toEqual({ id: expect.any(Number), username: 'lan' });
  expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).passwordHash).not.toContain(password);
  expect((await request(app).post('/api/auth/login').send({ username: 'LAN', password: 'wrong password' })).status).toBe(401);
  const login = await request(app).post('/api/auth/login').send({ username: 'LAN', password });
  expect(login.status).toBe(200);
  expect((await request(app).get('/api/auth/me').set(auth(login.body.token))).body).toEqual(user);
  expect((await request(app).post('/api/auth/logout').set(auth(token))).status).toBe(204);
  expect((await request(app).get('/api/tasks').set(auth(token))).status).toBe(401);
});

it('preserves legacy tasks and binds task mutations to the creator', async () => {
  const legacy = await prisma.task.create({ data: { title: 'Legacy task' } });
  const owner = await signUp('owner');
  const teammate = await signUp('teammate');
  const created = await request(app).post('/api/tasks').set(auth(owner.token)).send({
    title: 'Owned task',
    ownerId: teammate.user.id,
  });
  expect(created.body.ownerId).toBe(owner.user.id);
  const path = `/api/tasks/${created.body.id}`;
  expect((await request(app).get(path).set(auth(teammate.token))).status).toBe(200);
  expect((await request(app).put(path).set(auth(teammate.token)).send({ title: 'Changed' })).status).toBe(404);
  expect((await request(app).patch(`${path}/status`).set(auth(teammate.token)).send({ status: 'done' })).status).toBe(404);
  expect((await request(app).delete(path).set(auth(teammate.token))).status).toBe(404);
  const legacyPath = `/api/tasks/${legacy.id}`;
  expect((await request(app).get(legacyPath).set(auth(owner.token))).body.ownerId).toBeNull();
  expect((await request(app).delete(legacyPath).set(auth(owner.token))).status).toBe(404);
});

it('supports comment CRUD, scopes writes to the author and cascades task deletion', async () => {
  const owner = await signUp('owner');
  const teammate = await signUp('teammate');
  const task = await request(app).post('/api/tasks').set(auth(owner.token)).send({ title: 'Discuss this' });
  const path = `/api/tasks/${task.body.id}/comments`;
  expect((await request(app).post(path).set(auth(teammate.token)).send({ body: '   ' })).status).toBe(400);
  const comment = await request(app).post(path).set(auth(teammate.token)).send({ body: '  Draft is ready.  ' });
  expect(comment.status).toBe(201);
  const commentPath = `${path}/${comment.body.id}`;
  expect((await request(app).get(path).set(auth(owner.token))).body).toEqual([
    expect.objectContaining({ body: 'Draft is ready.', author: teammate.user }),
  ]);
  expect((await request(app).put(commentPath).set(auth(owner.token)).send({ body: 'Changed' })).status).toBe(404);
  expect((await request(app).delete(commentPath).set(auth(owner.token))).status).toBe(404);
  const edited = await request(app).put(commentPath).set(auth(teammate.token)).send({ body: 'Final draft is ready.' });
  expect(edited.body.body).toBe('Final draft is ready.');
  expect((await request(app).delete(commentPath).set(auth(teammate.token))).status).toBe(204);
  await request(app).post(path).set(auth(teammate.token)).send({ body: 'Second comment' }).expect(201);
  await request(app).delete(`/api/tasks/${task.body.id}`).set(auth(owner.token)).expect(204);
  expect(await prisma.comment.count({ where: { taskId: task.body.id } })).toBe(0);
});

it('previews a public GitHub issue without creating a task and rejects other hosts', async () => {
  const { token } = await signUp('importer');
  const lookup = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
    title: 'Add CSV export',
    body: 'Export the current task list.',
  })));
  const path = '/api/integrations/github/issue';
  const preview = await request(app).post(path).set(auth(token)).send({ url: 'https://github.com/octo/board/issues/42' });
  expect(preview.status).toBe(200);
  expect(preview.body).toEqual({
    title: 'Add CSV export',
    description: 'https://github.com/octo/board/issues/42\n\nExport the current task list.',
  });
  expect(lookup).toHaveBeenCalledWith('https://api.github.com/repos/octo/board/issues/42', expect.any(Object));
  expect(await prisma.task.count()).toBe(0);
  expect((await request(app).post(path).set(auth(token)).send({ url: 'https://example.com/octo/board/issues/42' })).status).toBe(400);
  expect(lookup).toHaveBeenCalledTimes(1);
});
