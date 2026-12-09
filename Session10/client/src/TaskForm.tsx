import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PRIORITIES, PRIORITY_LABELS, TITLE_MAX_LENGTH, type Task, type TaskInput, type TaskPriority } from './types';

interface TaskFormProps {
  editingTask: Task | null;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancelEdit: () => void;
  onPreviewIssue?: (url: string) => Promise<Pick<TaskInput, 'title' | 'description'>>;
}

const EMPTY_INPUT: TaskInput = { title: '', description: '', assignee: '', priority: 'medium', dueDate: '' };

function validate(input: TaskInput): string | null {
  const title = input.title.trim();
  if (!title) return 'Title is required';
  if (title.length > TITLE_MAX_LENGTH) return `Title must be at most ${TITLE_MAX_LENGTH} characters`;
  return null;
}

export function TaskForm({ editingTask, onSubmit, onCancelEdit, onPreviewIssue }: TaskFormProps) {
  const titleField = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState<TaskInput>(EMPTY_INPUT);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [issueUrl, setIssueUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [imported, setImported] = useState(false);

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
    if (editingTask) titleField.current?.focus();
  }, [editingTask]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || importing) return;
    const validationError = validate(input);
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsSaving(true);
    try {
      await onSubmit(input);
      setInput(EMPTY_INPUT);
      setIssueUrl('');
      setImported(false);
      setImportError(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the task');
    } finally {
      setIsSaving(false);
    }
  }

  async function previewIssue() {
    if (!onPreviewIssue || importing || isSaving || !issueUrl.trim()) return;
    setImporting(true);
    setImportError(null);
    setImported(false);
    try {
      const draft = await onPreviewIssue(issueUrl);
      setInput((current) => ({ ...current, ...draft }));
      setError(null);
      setImported(true);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Could not preview the GitHub issue');
    } finally {
      setImporting(false);
    }
  }

  const titleLength = input.title.trim().length;

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <h2>{editingTask ? 'Edit task' : 'New task'}</h2>
      {!editingTask && onPreviewIssue && (
        <details className="issue-import">
          <summary>Import from GitHub</summary>
          <div className="field">
            <label htmlFor="issue-url">Public GitHub issue URL</label>
            <input id="issue-url" type="url" value={issueUrl} maxLength={240} disabled={importing || isSaving}
              onChange={(event) => { setIssueUrl(event.target.value); setImported(false); }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  void previewIssue();
                }
              }} />
          </div>
          <button className="btn" type="button" onClick={() => void previewIssue()} disabled={!issueUrl.trim() || importing || isSaving}>
            {importing ? 'Loading issue…' : 'Fill title and description'}
          </button>
          {importError && <p className="form-error" role="alert">{importError}</p>}
          {imported && <p className="task-meta" role="status">Issue loaded. Review the draft and add the task.</p>}
        </details>
      )}
      <div className="field">
        <label htmlFor="task-title">Title *</label>
        <input
          id="task-title"
          ref={titleField}
          disabled={importing}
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
          disabled={importing}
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
        <button type="submit" className="btn btn-primary" disabled={isSaving || importing}>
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
