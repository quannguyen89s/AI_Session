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
  const canEdit = task.ownerId === userId;

  return (
    <li
      className="task-card"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', String(task.id));
        e.dataTransfer.effectAllowed = 'move';
      }}
    >
      <div className="task-card-heading">
        <h4>{task.title}</h4>
        <span className={`badge-priority priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
      </div>
      {task.description && <p className="task-description">{task.description}</p>}
      <p className="task-meta task-details">
        <span>{task.assignee ?? 'Unassigned'}</span>
        {task.dueDate && <time dateTime={task.dueDate}>Due {task.dueDate}</time>}
        {isOverdue(task) && <span className="badge-overdue">Overdue</span>}
      </p>
      {canEdit && <div className="task-actions task-move">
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
      </div>}
      <div className="task-actions task-footer">
        <button className="btn btn-quiet comments-toggle" type="button" aria-expanded={showComments}
          aria-controls={commentsId} onClick={() => setShowComments(!showComments)}>
          Comments
        </button>
        {canEdit && <div className="task-actions">
          <button type="button" className="btn btn-quiet" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>
            Edit
          </button>
          <button type="button" className="btn btn-quiet btn-danger" onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}>
            Delete
          </button>
        </div>}
      </div>
      <div className="comments-panel" id={commentsId} hidden={!showComments}>
        {showComments && <Comments taskId={task.id} userId={userId} />}
      </div>
    </li>
  );
}
