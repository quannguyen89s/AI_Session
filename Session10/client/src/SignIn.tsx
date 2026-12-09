import { useState, type FormEvent } from 'react';
import { api } from './api';
import type { User } from './types';

export function SignIn({ onSignIn, notice }: { onSignIn: (user: User) => void; notice: string | null }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      onSignIn(await api.authenticate(signup ? 'signup' : 'login', String(data.get('username')), String(data.get('password'))));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not connect to Team Board');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app-shell auth-shell">
      <h1 className="brand">Team Board</h1>
      <form key={String(signup)} className="task-form" onSubmit={submit}>
        <h2>{signup ? 'Create an account' : 'Sign in'}</h2>
        {notice && <p role="status" className="task-meta">{notice}</p>}
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" name="username" autoComplete="username" required minLength={3} maxLength={24} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'}
            required minLength={12} maxLength={128} aria-describedby={signup ? 'password-hint' : undefined} />
          {signup && <span id="password-hint" className="char-count">Use at least 12 characters.</span>}
        </div>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {signup ? 'Create account' : 'Sign in'}
          </button>
          <button className="btn" type="button" disabled={busy} onClick={() => {
            setError(null);
            setSignup(!signup);
          }}>
            {signup ? 'Back to sign in' : 'Create an account'}
          </button>
        </div>
      </form>
    </main>
  );
}
