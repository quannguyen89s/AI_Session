import { Router } from 'express';
import { prisma } from '../db';
import { statusInputSchema, taskInputSchema } from '../schemas';

export const tasksRouter = Router();

// Prisma `Int` ids are 32-bit in PostgreSQL; larger values would make Prisma throw (500).
const MAX_ID = 2_147_483_647;

function parseId(raw: string): number | null {
  if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
  const id = Number(raw);
  return id <= MAX_ID ? id : null;
}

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
  const task = await prisma.task.create({ data: parsed.data });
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
  // updateMany instead of findUnique + update: no race where a concurrent delete turns 404 into 500.
  const { count } = await prisma.task.updateMany({ where: { id }, data: parsed.data });
  if (count === 0) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  res.json(await prisma.task.findUnique({ where: { id } }));
});

tasksRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid task id' });
    return;
  }
  const { count } = await prisma.task.deleteMany({ where: { id } });
  if (count === 0) {
    res.status(404).json({ error: 'Task not found' });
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
  const { count } = await prisma.task.updateMany({ where: { id }, data: parsed.data });
  if (count === 0) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  res.json(await prisma.task.findUnique({ where: { id } }));
});
