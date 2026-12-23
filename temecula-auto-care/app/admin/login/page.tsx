import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { LoginForm } from './LoginForm';

export default async function Login() {
  if (await currentUser()) redirect('/admin/');
  const ready = !!db().prepare('SELECT 1 FROM users LIMIT 1').get();
  return (
    <main className="login">
      <div className="login-logo"><img src="/logo-emblem.svg" alt="Temecula Accurate Auto Care" /></div>
      <h1>Sign in to the dashboard</h1>
      {ready ? <LoginForm /> : <p>There is no login yet. On the server, run <code>npm run create-admin -- you@example.com</code>, then reload this page.</p>}
    </main>
  );
}
