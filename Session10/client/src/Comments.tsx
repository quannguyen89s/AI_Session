import { useEffect, useId, useState, type FormEvent } from 'react';
import { api } from './api';
import type { TaskComment } from './types';

export function Comments({ taskId, userId }: { taskId: number; userId: number }) {
  const inputId = useId();
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [body, setBody] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    api.listComments(taskId)
      .then((items) => { if (current) setComments(items); })
      .catch((err: Error) => { if (current) setError(err.message); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [taskId, attempt]);

  function resetDraft() {
    setEditing(null);
    setBody('');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (editing === null) {
        const comment = await api.createComment(taskId, body);
        setComments((items) => [...items, comment]);
      } else {
        const comment = await api.updateComment(taskId, editing, body);
        setComments((items) => items.map((item) => item.id === comment.id ? comment : item));
      }
      resetDraft();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the comment');
    } finally {
      setBusy(false);
    }
  }

  async function remove(commentId: number) {
    if (!window.confirm('Delete this comment?')) return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteComment(taskId, commentId);
      setComments((items) => items.filter((comment) => comment.id !== commentId));
      if (editing === commentId) resetDraft();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the comment');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="comments">
      {loading ? <p className="task-meta" role="status">Loading comments…</p> : (
        comments.length > 0 ? <ul className="comment-list">
          {comments.map((comment) => (
            <li key={comment.id}>
              <strong className="task-meta">{comment.author.username}</strong>
              <p className="comment-body">{comment.body}</p>
              {comment.author.id === userId && (
                <div className="task-actions">
                  <button type="button" className="btn" disabled={busy} onClick={() => {
                    setEditing(comment.id);
                    setBody(comment.body);
                    document.getElementById(inputId)?.focus();
                  }}>Edit comment</button>
                  <button type="button" className="btn btn-danger" disabled={busy} onClick={() => void remove(comment.id)}>
                    Delete comment
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul> : !error && <p className="task-meta">No comments yet.</p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      {!loading && error && (
        <button type="button" className="btn" onClick={() => {
          setLoading(true);
          setError(null);
          setAttempt((value) => value + 1);
        }}>Reload comments</button>
      )}
      <form className="comment-form" onSubmit={save}>
        <div className="field">
          <label htmlFor={inputId}>{editing === null ? 'New comment' : 'Edit comment text'}</label>
          <textarea id={inputId} rows={2} maxLength={500} required disabled={busy || loading}
            value={body} onChange={(event) => setBody(event.target.value)} />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={busy || loading || !body.trim()}>
            {editing === null ? 'Post comment' : 'Save comment'}
          </button>
          {editing !== null && <button type="button" className="btn" disabled={busy} onClick={resetDraft}>Cancel</button>}
        </div>
      </form>
    </div>
  );
}
