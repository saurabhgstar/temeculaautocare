// Creates a dashboard login, or resets its password.
// Usage: npm run create-admin -- you@example.com
import { randomBytes, scryptSync } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import readline from 'node:readline/promises';

const email = (process.argv[2] || '').toLowerCase();
if (!email.includes('@')) {
  console.error('Usage: npm run create-admin -- you@example.com');
  process.exit(1);
}
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const password = await rl.question('Choose a password (12 characters or more): ');
rl.close();
if (password.length < 12) {
  console.error('That password is too short. Use 12 characters or more.');
  process.exit(1);
}
const dir = path.resolve(process.env.DATA_DIR || './data');
fs.mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(path.join(dir, 'site.db'));
db.exec('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL)');
db.exec('CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, userId INTEGER NOT NULL, expiresAt INTEGER NOT NULL)');
const salt = randomBytes(16).toString('hex');
const hash = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
db.prepare('INSERT INTO users (email, password) VALUES (?, ?) ON CONFLICT(email) DO UPDATE SET password = excluded.password').run(email, hash);
db.prepare('DELETE FROM sessions WHERE userId = (SELECT id FROM users WHERE email = ?)').run(email);
console.log(`Login ready for ${email}. Sign in at /admin/`);
