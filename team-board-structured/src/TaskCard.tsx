import { COLUMNS, type Task, type TaskStatus } from './types';

interface TaskCardProps {
  task: Task;
  onMove: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
}

function formatCreatedDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Renders a single task card with metadata and column movement controls. */
export function TaskCard({ task, onMove, onDelete }: TaskCardProps) {
  const currentIndex = COLUMNS.findIndex((col) => col.status === task.status);
  const prevColumn = currentIndex > 0 ? COLUMNS[currentIndex - 1] : null;
  const nextColumn = currentIndex < COLUMNS.length - 1 ? COLUMNS[currentIndex + 1] : null;

  return (
    <article className="task-card">
      <h3 className="task-title">{task.title}</h3>
      <div className="task-meta">
        <span className="task-assignee">
          {task.assignee ? `Assignee: ${task.assignee}` : 'Unassigned'}
        </span>
        <time className="task-date" dateTime={task.createdAt}>
          {formatCreatedDate(task.createdAt)}
        </time>
      </div>
      <div className="task-actions">
        {prevColumn && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onMove(task.id, prevColumn.status)}
          >
            ← {prevColumn.label}
          </button>
        )}
        {nextColumn && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onMove(task.id, nextColumn.status)}
          >
            {nextColumn.label} →
          </button>
        )}
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete task ${task.title}`}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
