import type { Task, TaskInput, TaskStatus } from './types';

// Empty in dev (Vite proxies /api); the Render backend URL in production builds.
const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!res.ok) {
    const body: unknown = await res.json().catch(() => null);
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

function toBody(input: TaskInput): string {
  return JSON.stringify({ ...input, dueDate: input.dueDate || null });
}

export const api = {
  listTasks: () => request<Task[]>('/tasks'),
  createTask: (input: TaskInput) =>
    request<Task>('/tasks', { method: 'POST', body: toBody(input) }),
  updateTask: (id: number, input: TaskInput) =>
    request<Task>(`/tasks/${id}`, { method: 'PUT', body: toBody(input) }),
  updateStatus: (id: number, status: TaskStatus) =>
    request<Task>(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTask: (id: number) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
};
