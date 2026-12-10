import { z } from 'zod';

export const TASK_STATUSES = ['todo', 'doing', 'done'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const;

export const taskInputSchema = z.object({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(80, 'Title must be at most 80 characters'),
  description: z.string().trim().max(500, 'Description must be at most 500 characters').default(''),
  assignee: z
    .string()
    .trim()
    .max(40, 'Assignee must be at most 40 characters')
    .nullish()
    .transform((value) => value || null),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES, { error: 'Priority must be one of: low, medium, high' }).optional(),
  dueDate: z.iso.date({ error: 'dueDate must be a valid date (YYYY-MM-DD)' }).nullable().optional(),
});

export const statusInputSchema = z.object({
  status: z.enum(TASK_STATUSES, { error: 'Status must be one of: todo, doing, done' }),
});

// PostgreSQL Int columns are signed 32-bit values.
export function parseId(raw: string): number | null {
  if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
  const id = Number(raw);
  return id <= 2_147_483_647 ? id : null;
}
