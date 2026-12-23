'use client';
import { useActionState } from 'react';
import { login } from '../actions';

export function LoginForm() {
  const [state, action, busy] = useActionState(login, null);
  return (
    <form action={action}>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" /></div>
      {state?.error && <p className="note-bad" role="alert">{state.error}</p>}
      <button className="abtn abtn-main" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
