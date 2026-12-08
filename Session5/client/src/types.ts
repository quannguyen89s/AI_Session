export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  description: string;
  assignee: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  assignee: string;
  priority: TaskPriority;
  /** YYYY-MM-DD, or '' for no due date */
  dueDate: string;
}

export const TITLE_MAX_LENGTH = 80;

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  doing: 'Doing',
  done: 'Done',
};

export const STATUSES: readonly TaskStatus[] = ['todo', 'doing', 'done'];

export const PRIORITIES: readonly TaskPriority[] = ['high', 'medium', 'low'];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};
