import { useEffect, useState, type FormEvent } from 'react';
import { TaskCard } from './TaskCard';
import {
  COLUMNS,
  TITLE_MAX_LENGTH,
  loadTasks,
  saveTasks,
  type Task,
  type TaskStatus,
} from './types';

function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Main Team Board application with task creation, column transitions, and localStorage sync. */
export function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const trimmedTitleLength = title.trim().length;
  const isOverLimit = trimmedTitleLength > TITLE_MAX_LENGTH;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedTitle = title.trim();
    const cleanedAssignee = assignee.trim();

    if (!cleanedTitle) {
      setError('Task title is required.');
      return;
    }

    if (cleanedTitle.length > TITLE_MAX_LENGTH) {
      setError(`Task title must be at most ${TITLE_MAX_LENGTH} characters.`);
      return;
    }

    const newTask: Task = {
      id: createTaskId(),
      title: cleanedTitle,
      assignee: cleanedAssignee || undefined,
      status: 'todo',
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle('');
    setAssignee('');
    setError(null);
  }

  function handleMoveTask(id: string, nextStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: nextStatus } : task)),
    );
  }

  function handleDeleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Team Board</h1>
          <p>Track team tasks across To do, Doing, and Done (saved in localStorage).</p>
        </div>
        <span className="task-total">{tasks.length} total tasks</span>
      </header>

      <main>
        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="field field-title">
              <label htmlFor="task-title">
                Task title <span className="required">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. Write PRD draft"
                aria-invalid={Boolean(error) || isOverLimit}
              />
              <span className={`char-count ${isOverLimit ? 'over-limit' : ''}`}>
                {trimmedTitleLength}/{TITLE_MAX_LENGTH}
              </span>
            </div>

            <div className="field field-assignee">
              <label htmlFor="task-assignee">Assignee (optional)</label>
              <input
                id="task-assignee"
                type="text"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="e.g. Lan"
              />
            </div>

            <button type="submit" className="btn btn-primary submit-btn">
              Add task
            </button>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </form>

        <section className="board" aria-label="Team task board">
          {COLUMNS.map((column) => {
            const columnTasks = tasks.filter((task) => task.status === column.status);
            return (
              <div key={column.status} className="column">
                <div className="column-header">
                  <h2>{column.label}</h2>
                  <span className="column-count">{columnTasks.length}</span>
                </div>
                <div className="column-list">
                  {columnTasks.length === 0 ? (
                    <p className="empty-state">No tasks in {column.label}.</p>
                  ) : (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onMove={handleMoveTask}
                        onDelete={handleDeleteTask}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
