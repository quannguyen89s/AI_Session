import { useEffect, useState, type FormEvent } from 'react';
import { PRIORITIES, PRIORITY_LABELS, TITLE_MAX_LENGTH, type Task, type TaskInput, type TaskPriority } from './types';

interface TaskFormProps {
  editingTask: Task | null;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancelEdit: () => void;
}

const EMPTY_INPUT: TaskInput = { title: '', description: '', assignee: '', priority: 'medium', dueDate: '' };

function validate(input: TaskInput): string | null {
  const title = input.title.trim();
  if (!title) return 'Title is required';
  if (title.length > TITLE_MAX_LENGTH) return `Title must be at most ${TITLE_MAX_LENGTH} characters`;
  return null;
}

export function TaskForm({ editingTask, onSubmit, onCancelEdit }: TaskFormProps) {
  const [input, setInput] = useState<TaskInput>(EMPTY_INPUT);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setInput(
      editingTask
        ? {
            title: editingTask.title,
            description: editingTask.description,
            assignee: editingTask.assignee ?? '',
            priority: editingTask.priority,
            dueDate: editingTask.dueDate ?? '',
          }
        : EMPTY_INPUT,
    );
    setError(null);
  }, [editingTask]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validate(input);
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsSaving(true);
    try {
      await onSubmit(input);
      setInput(EMPTY_INPUT);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the task');
    } finally {
      setIsSaving(false);
    }
  }

  const titleLength = input.title.trim().length;

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <h2>{editingTask ? 'Edit task' : 'New task'}</h2>
      <div className="field">
        <label htmlFor="task-title">Title *</label>
        <input
          id="task-title"
          value={input.title}
          onChange={(e) => setInput({ ...input, title: e.target.value })}
          aria-invalid={Boolean(error)}
          aria-describedby="task-title-count"
        />
        <span
          id="task-title-count"
          className={titleLength > TITLE_MAX_LENGTH ? 'char-count over-limit' : 'char-count'}
        >
          {titleLength}/{TITLE_MAX_LENGTH}
        </span>
      </div>
      <div className="field">
        <label htmlFor="task-assignee">Assignee</label>
        <input
          id="task-assignee"
          value={input.assignee}
          onChange={(e) => setInput({ ...input, assignee: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="task-priority">Priority</label>
        <select
          id="task-priority"
          value={input.priority}
          onChange={(e) => setInput({ ...input, priority: e.target.value as TaskPriority })}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="task-due-date">Due date</label>
        <input
          id="task-due-date"
          type="date"
          value={input.dueDate}
          onChange={(e) => setInput({ ...input, dueDate: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          rows={2}
          value={input.description}
          onChange={(e) => setInput({ ...input, description: e.target.value })}
        />
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {editingTask ? 'Save changes' : 'Add task'}
        </button>
        {editingTask && (
          <button type="button" className="btn" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
