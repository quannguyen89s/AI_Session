export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  title: string;
  assignee?: string;
  status: TaskStatus;
  createdAt: string;
}

export const TITLE_MAX_LENGTH = 80;
export const STORAGE_KEY = 'team-board-structured:tasks:v1';

export const COLUMNS: ReadonlyArray<{ status: TaskStatus; label: string }> = [
  { status: 'todo', label: 'To do' },
  { status: 'doing', label: 'Doing' },
  { status: 'done', label: 'Done' },
];

const VALID_STATUSES = new Set<TaskStatus>(['todo', 'doing', 'done']);

const INITIAL_TASKS: Task[] = [
  {
    id: 'seed-1',
    title: 'Write PRD draft',
    assignee: 'Lan',
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
];

function isValidTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.title === 'string' &&
    record.title.trim().length > 0 &&
    record.title.length <= TITLE_MAX_LENGTH &&
    typeof record.status === 'string' &&
    VALID_STATUSES.has(record.status as TaskStatus) &&
    typeof record.createdAt === 'string' &&
    (record.assignee === undefined || typeof record.assignee === 'string')
  );
}

/** Loads persisted tasks from localStorage, falling back safely on missing or corrupted data. */
export function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return INITIAL_TASKS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

/** Persists tasks to localStorage while guarding against storage quota or access errors. */
export function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage errors (e.g. private browsing or quota exceeded)
  }
}
