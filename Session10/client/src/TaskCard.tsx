import { useId, useState } from 'react';
import { Comments } from './Comments';
import { isOverdue } from './dates';
import { PRIORITY_LABELS, STATUSES, STATUS_LABELS, type Task, type TaskStatus } from './types';

interface TaskCardProps {
  task: Task;
  userId: number;
  onMove: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({ task, userId, onMove, onEdit, onDelete }: TaskCardProps) {
  const [showComments, setShowComments] = useState(false);
  const commentsId = useId();
  const index = STATUSES.indexOf(task.status);
  const prev = STATUSES[index - 1];
  const next = STATUSES[index + 1];

  return (
    <li className="task-card">
      <h3>{task.title}</h3>
      <span className={`badge-priority priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
      {task.description && <p className="task-description">{task.description}</p>}
      <p className="task-meta">
        {task.assignee ?? 'Unassigned'}
        {task.dueDate && <> · Due {task.dueDate}</>}
        {isOverdue(task) && <span className="badge-overdue">Overdue</span>}
      </p>
      {task.ownerId === userId && <div className="task-actions">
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
      </div>}
      <button className="btn comments-toggle" type="button" aria-expanded={showComments}
        aria-controls={commentsId} onClick={() => setShowComments(!showComments)}>
        Comments
      </button>
      <div id={commentsId} hidden={!showComments}>
        {showComments && <Comments taskId={task.id} userId={userId} />}
      </div>
    </li>
  );
}
