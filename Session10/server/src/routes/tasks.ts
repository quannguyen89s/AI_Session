import { Router } from 'express';
import { prisma } from '../db';
import { parseId, statusInputSchema, taskInputSchema } from '../schemas';
import { commentsRouter } from './comments';

export const tasksRouter = Router();
tasksRouter.use(commentsRouter);

tasksRouter.get('/', async (_req, res) => {
  const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(tasks);
});

tasksRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid task id' });
    return;
  }
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  res.json(task);
});

tasksRouter.post('/', async (req, res) => {
  const parsed = taskInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const task = await prisma.task.create({ data: { ...parsed.data, ownerId: res.locals.session.user.id } });
  res.status(201).json(task);
});

tasksRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid task id' });
    return;
  }
  const parsed = taskInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const [task] = await prisma.task.updateManyAndReturn({
    where: { id, ownerId: res.locals.session.user.id },
    data: parsed.data,
  });
  if (!task) {
    res.status(404).json({ error: 'Task not found or you do not own it' });
    return;
  }
  res.json(task);
});

tasksRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid task id' });
    return;
  }
  const { count } = await prisma.task.deleteMany({ where: { id, ownerId: res.locals.session.user.id } });
  if (count === 0) {
    res.status(404).json({ error: 'Task not found or you do not own it' });
    return;
  }
  res.status(204).end();
});

tasksRouter.patch('/:id/status', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid task id' });
    return;
  }
  const parsed = statusInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const [task] = await prisma.task.updateManyAndReturn({
    where: { id, ownerId: res.locals.session.user.id },
    data: parsed.data,
  });
  if (!task) {
    res.status(404).json({ error: 'Task not found or you do not own it' });
    return;
  }
  res.json(task);
});
