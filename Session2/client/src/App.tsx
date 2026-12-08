import { useEffect, useState } from 'react';
import { api } from './api';
import { TaskForm } from './TaskForm';
import { STATUS_LABELS, type Task, type TaskInput } from './types';

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listTasks()
      .then(setTasks)
      .catch((err: Error) => setLoadError(err.message));
  }, []);

  async function handleSubmit(input: TaskInput) {
    if (editingTask) {
      const updated = await api.updateTask(editingTask.id, input);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setEditingTask(null);
      return;
    }
    const created = await api.createTask(input);
    setTasks((prev) => [created, ...prev]);
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      if (editingTask?.id === task.id) setEditingTask(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not delete the task');
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Team Board</h1>
        <span>{tasks.length} tasks</span>
      </header>
      <TaskForm
        editingTask={editingTask}
        onSubmit={handleSubmit}
        onCancelEdit={() => setEditingTask(null)}
      />
      {loadError && (
        <p className="form-error" role="alert">
          {loadError}
        </p>
      )}
      <ul className="task-list" aria-label="Tasks">
        {tasks.length === 0 && <li className="empty-state">No tasks yet.</li>}
        {tasks.map((task) => (
          <li key={task.id} className="task-card">
            <div>
              <h3>{task.title}</h3>
              {task.description && <p className="task-description">{task.description}</p>}
              <p className="task-meta">
                {task.assignee ?? 'Unassigned'} · {STATUS_LABELS[task.status]}
              </p>
            </div>
            <div className="task-actions">
              <button type="button" className="btn" onClick={() => setEditingTask(task)}>
                Edit
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleDelete(task)}
                aria-label={`Delete ${task.title}`}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
