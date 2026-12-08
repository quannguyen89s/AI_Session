import type { Task } from './types';

/** Today's date in the user's local time zone as YYYY-MM-DD. */
export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** A task is overdue when it is not done and its due date is before today (YYYY-MM-DD compares as text). */
export function isOverdue(task: Pick<Task, 'status' | 'dueDate'>, today: string = todayIso()): boolean {
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today;
}
