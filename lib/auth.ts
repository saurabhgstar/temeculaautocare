import { createHash, randomBytes } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';

const COOKIE = 'taac_session';
const DAYS = 14;
const digest = (t: string) => createHash('sha256').update(t).digest('hex');

export async function startSession(userId: number) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = Date.now() + DAYS * 864e5;
  db().prepare('DELETE FROM sessions WHERE expiresAt < ?').run(Date.now());
  db().prepare('INSERT INTO sessions (token, userId, expiresAt) VALUES (?, ?, ?)').run(digest(token), userId, expiresAt);
  const https = (await headers()).get('x-forwarded-proto')?.startsWith('https') ?? false;
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: https, path: '/', expires: new Date(expiresAt) });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) db().prepare('DELETE FROM sessions WHERE token = ?').run(digest(token));
  jar.delete(COOKIE);
}

export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return (db()
    .prepare('SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.userId WHERE s.token = ? AND s.expiresAt > ?')
    .get(digest(token), Date.now()) ?? null) as { id: number; email: string } | null;
}

/** Call at the top of every dashboard page and every dashboard action. */
export async function requireAdmin() {
  const user = await currentUser();
  if (!user) redirect('/admin/login/');
  return user;
}

// Simple in-memory limiter. It resets when the server restarts.
const hits = new Map<string, number[]>();
export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

export async function clientIp() {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}
