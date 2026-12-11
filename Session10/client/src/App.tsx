import { useEffect, useState } from 'react';
import { api, clearSession, hasSession, SESSION_EXPIRED } from './api';
import { SignIn } from './SignIn';
import { TaskCard } from './TaskCard';
import { isOverdue } from './dates';
import { TaskForm } from './TaskForm';
import { sortByPriority } from './taskOrder';
import { STATUSES, STATUS_LABELS, type Task, type TaskInput, type TaskStatus, type User } from './types';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(hasSession);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function checkSession() {
    setChecking(true);
    setError(null);
    try {
      setUser(await api.currentUser());
    } catch (err) {
      if (hasSession()) setError(err instanceof Error ? err.message : 'Could not check your session');
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    function sessionExpired() {
      setUser(null);
      setNotice('Your session ended. Sign in again to continue.');
    }
    window.addEventListener(SESSION_EXPIRED, sessionExpired);
    if (hasSession()) void checkSession();
    return () => window.removeEventListener(SESSION_EXPIRED, sessionExpired);
  }, []);

  if (checking || error) {
    return (
      <main className="app-shell auth-shell">
        <h1 className="brand">Team Board</h1>
        {checking ? <p role="status">Checking your session…</p> : (
          <>
            <p role="alert" className="form-error">{error}</p>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={() => void checkSession()}>Retry</button>
              <button className="btn" onClick={() => { clearSession(); setError(null); }}>Return to sign in</button>
            </div>
          </>
        )}
      </main>
    );
  }
  if (!user) return <SignIn notice={notice} onSignIn={(account) => { setNotice(null); setUser(account); }} />;
  return <Board key={user.id} user={user} onSignOut={() => { clearSession(); setUser(null); }} />;
}

function Board({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null);

  useEffect(() => {
    let current = true;
    api.listTasks()
      .then((items) => { if (current) setTasks(items); })
      .catch((err: Error) => { if (current) setError(err.message); });
    return () => { current = false; };
  }, []);

  async function signOut() {
    setSigningOut(true);
    try {
      await api.signOut();
      onSignOut();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign out. Try again.');
    } finally {
      setSigningOut(false);
    }
  }

  function replaceTask(updated: Task) {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  function editTask(task: Task) {
    setEditingTask(task);
    setComposerOpen(true);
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
        <div className="app-header-inner">
          <h1 className="brand">Team Board</h1>
          <div className="account-summary">
            <span className="account-name">
              <span className="account-initial" aria-hidden="true">{user.username[0].toUpperCase()}</span>
              <span>{user.username}</span>
            </span>
            <button className="btn btn-quiet" onClick={() => void signOut()} disabled={signingOut}>Sign out</button>
          </div>
        </div>
      </header>
      <div className="layout">
        <aside className="sidebar" aria-label="Task form">
          <button
            className={`btn sidebar-toggle${composerOpen ? '' : ' btn-primary'}`}
            type="button"
            aria-expanded={composerOpen}
            aria-controls="task-composer"
            onClick={() => setComposerOpen(!composerOpen)}
          >
            {composerOpen ? 'Hide task form' : editingTask ? 'Continue editing' : 'New task'}
          </button>
          <div id="task-composer" className="composer" data-open={composerOpen}>
            <TaskForm
              key={editingTask?.id ?? 'new'}
              editingTask={editingTask}
              onSubmit={handleSubmit}
              onCancelEdit={() => setEditingTask(null)}
              onPreviewIssue={api.previewIssue}
            />
          </div>
        </aside>
        <main className="board">
          <div className="board-toolbar">
            <div className="board-heading">
              <h2>Tasks</h2>
              <p className="app-summary">
                {visibleTasks.length !== tasks.length && `${visibleTasks.length} of `}
                {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                {overdueCount > 0 && <span className="summary-overdue"> · {overdueCount} overdue</span>}
              </p>
            </div>
            <div className="filter-bar" role="search">
              <div className="field">
                <label htmlFor="filter-search">Search title</label>
                <input
                  id="filter-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Find a task"
                />
              </div>
              <div className="field">
                <label htmlFor="filter-assignee">Filter by assignee</label>
                <select
                  id="filter-assignee"
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                >
                  <option value="">Everyone</option>
                  {assignees.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {error && <p className="form-error board-error" role="alert">{error}</p>}
          <div className="board-columns">
            {STATUSES.map((status) => {
              const columnTasks = sortByPriority(visibleTasks.filter((t) => t.status === status));
              return (
                <section
                  key={status}
                  className={`column${dragOver === status ? ' drag-over' : ''}`}
                  data-status={status}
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
                  <h3 id={`column-${status}`} className="column-heading">
                    {STATUS_LABELS[status]} <span className="column-count">{columnTasks.length}</span>
                  </h3>
                  <ul className="task-list">
                    {columnTasks.length === 0 && <li className="empty-state">No tasks</li>}
                    {columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        userId={user.id}
                        onMove={handleMove}
                        onEdit={editTask}
                        onDelete={handleDelete}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
