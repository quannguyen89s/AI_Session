import type { Task, TaskComment, TaskInput, TaskStatus, User } from './types';

// Empty in dev (Vite proxies /api); the Render backend URL in production builds.
const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? '';
const SESSION_KEY = 'team-board-session';
export const SESSION_EXPIRED = 'team-board-session-expired';

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function hasSession() {
  return Boolean(sessionStorage.getItem(SESSION_KEY));
}

async function request<T>(path: string, init?: RequestInit, authenticated = true): Promise<T> {
  const token = authenticated ? sessionStorage.getItem(SESSION_KEY) : null;
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    if (res.status === 401 && token && sessionStorage.getItem(SESSION_KEY) === token) {
      clearSession();
      window.dispatchEvent(new Event(SESSION_EXPIRED));
    }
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
  async authenticate(mode: 'signup' | 'login', username: string, password: string) {
    const { user, token } = await request<{ user: User; token: string }>(
      `/auth/${mode}`, { method: 'POST', body: JSON.stringify({ username, password }) }, false,
    );
    sessionStorage.setItem(SESSION_KEY, token);
    return user;
  },
  currentUser: () => request<User>('/auth/me'),
  signOut: () => request<void>('/auth/logout', { method: 'POST' }),
  listTasks: () => request<Task[]>('/tasks'),
  createTask: (input: TaskInput) =>
    request<Task>('/tasks', { method: 'POST', body: toBody(input) }),
  updateTask: (id: number, input: TaskInput) =>
    request<Task>(`/tasks/${id}`, { method: 'PUT', body: toBody(input) }),
  updateStatus: (id: number, status: TaskStatus) =>
    request<Task>(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTask: (id: number) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
  listComments: (taskId: number) => request<TaskComment[]>(`/tasks/${taskId}/comments`),
  createComment: (taskId: number, body: string) =>
    request<TaskComment>(`/tasks/${taskId}/comments`, { method: 'POST', body: JSON.stringify({ body }) }),
  updateComment: (taskId: number, commentId: number, body: string) =>
    request<TaskComment>(`/tasks/${taskId}/comments/${commentId}`, { method: 'PUT', body: JSON.stringify({ body }) }),
  deleteComment: (taskId: number, commentId: number) =>
    request<void>(`/tasks/${taskId}/comments/${commentId}`, { method: 'DELETE' }),
  previewIssue: (url: string) =>
    request<Pick<TaskInput, 'title' | 'description'>>('/integrations/github/issue', {
      method: 'POST', body: JSON.stringify({ url }),
    }),
};
