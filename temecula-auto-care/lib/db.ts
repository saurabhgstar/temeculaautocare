import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite'; // built into Node, nothing to compile
import { hashPassword } from './password';
import { seed } from './seed';

export const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || './data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

const g = globalThis as unknown as { __db?: DatabaseSync };

const SERVICE_PHOTOS = {
  'factory-scheduled-maintenance': 'maintenance', 'check-engine-light': 'diagnostics', 'air-conditioning': 'air-conditioning', brakes: 'brakes',
  'shocks-and-struts': 'struts', 'fluid-leaks': 'leaks', 'engine-repair': 'engine', transmission: 'transmission', 'batteries-and-alternators': 'battery',
};
const PAGE_PHOTOS = { '/': 'inspection', '/auto-services': 'lift', '/coupon': 'struts', '/contacts': 'maintenance', '/blog': 'engine' };

/** Brings a database made by an earlier version up to date without touching logins, inquiries or edits. */
function upgrade(d: DatabaseSync) {
  const { user_version: version } = d.prepare('PRAGMA user_version').get() as { user_version: number };
  if (version >= 2) return;
  if (version >= 1) return upgrade2(d);
  d.exec('BEGIN');
  try {
    for (const table of ['pages', 'services', 'posts']) d.exec(`ALTER TABLE ${table} ADD COLUMN tags TEXT NOT NULL DEFAULT ''`);
    for (const table of ['pages', 'services']) d.exec(`ALTER TABLE ${table} ADD COLUMN image TEXT NOT NULL DEFAULT ''`);
    const photo = { service: d.prepare('UPDATE services SET image = ? WHERE slug = ?'), page: d.prepare('UPDATE pages SET image = ? WHERE path = ?') };
    for (const [slug, name] of Object.entries(SERVICE_PHOTOS)) photo.service.run(`/photos/${name}.webp`, slug);
    for (const [path, name] of Object.entries(PAGE_PHOTOS)) photo.page.run(`/photos/${name}.webp`, path);
    d.exec("ALTER TABLE inquiries ADD COLUMN emailed TEXT NOT NULL DEFAULT ''");
    const row = d.prepare("SELECT value FROM settings WHERE key = 'site'").get() as { value: string };
    const site = JSON.parse(row.value);
    // Earlier versions used a placeholder logo made for a white header.
    if (site.logo === '/logo.svg') site.logo = '/logo-emblem.svg';
    delete site.logoLight;
    d.prepare("UPDATE settings SET value = ? WHERE key = 'site'").run(JSON.stringify(site));
    d.exec('PRAGMA user_version = 1');
    d.exec('COMMIT');
  } catch (e) {
    d.exec('ROLLBACK');
    throw e;
  }
  upgrade2(d);
}

/** Uses the new photos where the page still has the photo it came with. */
function upgrade2(d: DatabaseSync) {
  const swap = d.prepare('UPDATE pages SET image = ? WHERE path = ? AND image = ?');
  swap.run('/photos/workshop.webp', '/', '/photos/inspection.webp');
  swap.run('/photos/headlights.webp', '/contacts', '/photos/maintenance.webp');
  swap.run('/photos/hero.webp', '/auto-services', '/photos/lift.webp');
  swap.run('/photos/battery.webp', '/coupon', '/photos/struts.webp');
  d.exec('PRAGMA user_version = 2');
}


export function db() {
  if (g.__db) return g.__db;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const d = new DatabaseSync(path.join(DATA_DIR, 'site.db'));
  d.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000');
  d.exec(`
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY, path TEXT UNIQUE NOT NULL, title TEXT NOT NULL, template TEXT NOT NULL DEFAULT 'custom',
      status TEXT NOT NULL DEFAULT 'published', intro TEXT NOT NULL DEFAULT '', content TEXT NOT NULL DEFAULT '',
      data TEXT NOT NULL DEFAULT '{}', seoTitle TEXT NOT NULL DEFAULT '', seoDescription TEXT NOT NULL DEFAULT '',
      ogImage TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0, updatedAt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '', scene TEXT NOT NULL DEFAULT '', sort INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published', seoTitle TEXT NOT NULL DEFAULT '', seoDescription TEXT NOT NULL DEFAULT '',
      ogImage TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0, updatedAt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, excerpt TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '', cover TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT 'Auto care',
      status TEXT NOT NULL DEFAULT 'draft', publishedAt TEXT NOT NULL, seoTitle TEXT NOT NULL DEFAULT '',
      seoDescription TEXT NOT NULL DEFAULT '', ogImage TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0,
      updatedAt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
      vehicle TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new',
      notes TEXT NOT NULL DEFAULT '', createdAt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, userId INTEGER NOT NULL, expiresAt INTEGER NOT NULL);
  `);
  const empty = !d.prepare('SELECT 1 FROM settings LIMIT 1').get();
  if (empty) {
    d.exec('BEGIN');
    try { seed(d); d.exec('COMMIT'); } catch (e) { d.exec('ROLLBACK'); throw e; }
  }

  upgrade(d);

  // First start: create the owner account from environment variables, if given.
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD && !d.prepare('SELECT 1 FROM users LIMIT 1').get()) {
    d.prepare('INSERT OR IGNORE INTO users (email, password) VALUES (?, ?)').run(ADMIN_EMAIL.toLowerCase(), hashPassword(ADMIN_PASSWORD));
  }
  g.__db = d;
  return d;
}
