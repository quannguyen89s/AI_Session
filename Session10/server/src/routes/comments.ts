import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { publicUser } from '../auth';
import { prisma } from '../db';
import { parseId } from '../schemas';

export const commentsRouter = Router();
const commentInput = z.object({
  body: z.string().trim().min(1, 'Enter a comment').max(500, 'Comment must be at most 500 characters'),
});
const selectComment = {
  id: true,
  body: true,
  createdAt: true,
  author: { select: publicUser },
} as const;

commentsRouter.get('/:taskId/comments', async (req, res) => {
  const id = parseId(req.params.taskId);
  if (!id) {
    res.status(400).json({ error: 'Invalid task id' });
    return;
  }
  const task = await prisma.task.findUnique({
    where: { id },
    select: { comments: { orderBy: { id: 'asc' }, select: selectComment } },
  });
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }
  res.json(task.comments);
});

commentsRouter.post('/:taskId/comments', async (req, res) => {
  const taskId = parseId(req.params.taskId);
  if (!taskId) {
    res.status(400).json({ error: 'Invalid task id' });
    return;
  }
  const parsed = commentInput.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  try {
    const comment = await prisma.comment.create({
      data: { body: parsed.data.body, taskId, authorId: res.locals.session.user.id },
      select: selectComment,
    });
    res.status(201).json(comment);
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2003') throw error;
    res.status(404).json({ error: 'Task not found' });
  }
});

commentsRouter.put('/:taskId/comments/:commentId', async (req, res) => {
  const taskId = parseId(req.params.taskId);
  const id = parseId(req.params.commentId);
  if (!taskId || !id) {
    res.status(400).json({ error: 'Invalid task or comment id' });
    return;
  }
  const parsed = commentInput.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const user = res.locals.session.user;
  const [comment] = await prisma.comment.updateManyAndReturn({
    where: { id, taskId, authorId: user.id },
    data: parsed.data,
    select: { id: true, body: true, createdAt: true },
  });
  if (!comment) {
    res.status(404).json({ error: 'Comment not found or you did not write it' });
    return;
  }
  res.json({ ...comment, author: user });
});

commentsRouter.delete('/:taskId/comments/:commentId', async (req, res) => {
  const taskId = parseId(req.params.taskId);
  const id = parseId(req.params.commentId);
  if (!taskId || !id) {
    res.status(400).json({ error: 'Invalid task or comment id' });
    return;
  }
  const { count } = await prisma.comment.deleteMany({ where: { id, taskId, authorId: res.locals.session.user.id } });
  if (!count) {
    res.status(404).json({ error: 'Comment not found or you did not write it' });
    return;
  }
  res.status(204).end();
});
