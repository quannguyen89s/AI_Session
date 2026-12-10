import { isOverdue } from './dates';
import { PRIORITY_LABELS, STATUSES, STATUS_LABELS, type Task, type TaskStatus } from './types';

interface TaskCardProps {
  task: Task;
  onMove: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({ task, onMove, onEdit, onDelete }: TaskCardProps) {
  const index = STATUSES.indexOf(task.status);
  const prev = STATUSES[index - 1];
  const next = STATUSES[index + 1];

  return (
    <li
      className="task-card"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', String(task.id));
        e.dataTransfer.effectAllowed = 'move';
      }}
    >
      <h3>{task.title}</h3>
      <span className={`badge-priority priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
      {task.description && <p className="task-description">{task.description}</p>}
      <p className="task-meta">
        {task.assignee ?? 'Unassigned'}
        {task.dueDate && <> · Due {task.dueDate}</>}
        {isOverdue(task) && <span className="badge-overdue">Overdue</span>}
      </p>
      <div className="task-actions">
        {prev && (
          <button type="button" className="btn" onClick={() => onMove(task, prev)}>
            ← {STATUS_LABELS[prev]}
          </button>
        )}
        {next && (
          <button type="button" className="btn" onClick={() => onMove(task, next)}>
            {STATUS_LABELS[next]} →
          </button>
        )}
        <button type="button" className="btn" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onDelete(task)}
          aria-label={`Delete ${task.title}`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
