import { useEffect, useState } from 'react';
import { api } from './api';
import { TaskCard } from './TaskCard';
import { isOverdue } from './dates';
import { TaskForm } from './TaskForm';
import { sortByPriority } from './taskOrder';
import { STATUSES, STATUS_LABELS, type Task, type TaskInput, type TaskStatus } from './types';

export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null);

  useEffect(() => {
    api
      .listTasks()
      .then(setTasks)
      .catch((err: Error) => setError(err.message));
  }, []);

  function replaceTask(updated: Task) {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function handleSubmit(input: TaskInput) {
    if (editingTask) {
      replaceTask(await api.updateTask(editingTask.id, input));
      setEditingTask(null);
      return;
    }
    const created = await api.createTask(input);
    setTasks((prev) => [created, ...prev]);
  }

  async function handleMove(task: Task, status: TaskStatus) {
    try {
      replaceTask(await api.updateStatus(task.id, status));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not move the task');
    }
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      if (editingTask?.id === task.id) setEditingTask(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the task');
    }
  }

  const assignees = [...new Set(tasks.map((t) => t.assignee).filter((a): a is string => Boolean(a)))].sort();
  const overdueCount = tasks.filter((t) => isOverdue(t)).length;
  const query = search.trim().toLowerCase();
  const visibleTasks = tasks.filter(
    (t) =>
      (!assigneeFilter || t.assignee === assigneeFilter) &&
      (!query || t.title.toLowerCase().includes(query)),
  );

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Team Board</h1>
        <span className="app-summary">
          {tasks.length} tasks · {overdueCount} overdue
        </span>
      </header>
      <div className="layout">
        <aside className="sidebar" aria-label="Task form and filters">
        <TaskForm
          editingTask={editingTask}
          onSubmit={handleSubmit}
          onCancelEdit={() => setEditingTask(null)}
        />
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="filter-bar" role="search">
          <div className="field">
            <label htmlFor="filter-assignee">Filter by assignee</label>
            <select
              id="filter-assignee"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
            >
              <option value="">Everyone</option>
              {assignees.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="filter-search">Search title</label>
            <input
              id="filter-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        </aside>
        <main className="board">
          {STATUSES.map((status) => {
            const columnTasks = sortByPriority(visibleTasks.filter((t) => t.status === status));
            return (
              <section
                key={status}
                className={`column${dragOver === status ? ' drag-over' : ''}`}
                aria-labelledby={`column-${status}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  setDragOver(status);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(null);
                  const task = tasks.find((t) => t.id === Number(e.dataTransfer.getData('text/plain')));
                  if (task && task.status !== status) void handleMove(task, status);
                }}
              >
                <h2 id={`column-${status}`}>
                  {STATUS_LABELS[status]} <span className="column-count">{columnTasks.length}</span>
                </h2>
                <ul className="task-list">
                  {columnTasks.length === 0 && <li className="empty-state">No tasks</li>}
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onMove={handleMove}
                      onEdit={setEditingTask}
                      onDelete={handleDelete}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}
