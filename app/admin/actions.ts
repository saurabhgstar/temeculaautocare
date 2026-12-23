'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import sanitizeHtml from 'sanitize-html';
import { clientIp, endSession, limited, requireAdmin, startSession } from '@/lib/auth';
import { cleanHtml, safeHref, setting, slugify, tagList, type SettingKey } from '@/lib/content';
import { db } from '@/lib/db';
import { explain, sendTest } from '@/lib/mail';
import { checkPassword, hashPassword } from '@/lib/password';
import { settings as defaults } from '@/lib/seed';
import { saveImage } from '@/lib/uploads';

export type Result = { ok: true; message?: string; goto?: string } | { ok: false; error: string };
const now = () => new Date().toISOString();
const str = (v: unknown, max = 500) => String(v ?? '').trim().slice(0, max);
const saved = (extra: object = {}): Result => { revalidatePath('/', 'layout'); return { ok: true, ...extra }; };
const fail = (error: string): Result => ({ ok: false, error });
const isUnique = (e: unknown) => String((e as Error)?.message).includes('UNIQUE');

/* Signing in and out */
export async function login(_: { error: string } | null, form: FormData) {
  const email = str(form.get('email'), 200).toLowerCase();
  if (limited(`login:${await clientIp()}`, 10, 15 * 60e3) || limited(`login:${email}`, 10, 15 * 60e3))
    return { error: 'Too many attempts. Wait 15 minutes and try again.' };
  const user = db().prepare('SELECT * FROM users WHERE email = ?').get(email) as { id: number; password: string } | undefined;
  // Always run one check, so the response time does not show which emails exist.
  const ok = checkPassword(String(form.get('password') ?? ''), user?.password ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`);
  if (!user || !ok) return { error: 'That email and password do not match.' };
  await startSession(user.id);
  redirect('/admin/');
}

export async function logout() {
  await endSession();
  redirect('/admin/login/');
}

export async function changePassword(value: any): Promise<Result> {
  const me = await requireAdmin();
  const row = db().prepare('SELECT password FROM users WHERE id = ?').get(me.id) as { password: string };
  if (!checkPassword(String(value.current ?? ''), row.password)) return fail('The current password is not right.');
  if (String(value.next ?? '').length < 12) return fail('Use 12 characters or more for the new password.');
  db().prepare('UPDATE users SET password = ? WHERE id = ?').run(hashPassword(value.next), me.id);
  db().prepare('DELETE FROM sessions WHERE userId = ?').run(me.id);
  await startSession(me.id);
  return { ok: true, message: 'Password changed. Other devices have been signed out.' };
}

/* Settings: site details, menus, offers, reviews, custom code */
const links = (list: any) =>
  (Array.isArray(list) ? list : []).slice(0, 40).map((m) => ({ label: str(m.label, 80), href: str(m.href, 500) }));

export async function saveSetting(key: SettingKey, value: any): Promise<Result> {
  await requireAdmin();
  if (!(key in defaults)) return fail('Unknown setting.');
  let next: any;
  if (key === 'site') {
    next = Object.fromEntries(Object.keys(defaults.site).map((k) => [k, k === 'hours' ? null : str(value[k], 2000)]));
    next.hours = (value.hours ?? []).slice(0, 10).map((h: any) => ({ days: str(h.days, 80), time: str(h.time, 80) }));
    if (!next.name) return fail('Add the business name.');
    if (next.phone.replace(/\D/g, '').length < 10) return fail('Check the phone number. It needs at least 10 digits.');
    if (next.textPhone && next.textPhone.replace(/\D/g, '').length < 10) return fail('Check the text message number. It needs at least 10 digits.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) return fail('Check the email address. It should look like name@example.com.');
    next.logo ||= defaults.site.logo;
    for (const k of ['googleUrl', 'yelpUrl', 'facebookUrl']) if (next[k] && !/^https?:\/\//.test(next[k])) return fail('Review links must start with https://');
    // Accept the whole <iframe> code from Google Maps as well as the address alone.
    next.mapEmbed = next.mapEmbed.match(/src="([^"]+)"/)?.[1] ?? next.mapEmbed;
    if (next.mapEmbed && !next.mapEmbed.startsWith('https://www.google.com/maps/')) return fail('For the map, paste the embed code from Google Maps (Share, then Embed a map).');
  } else if (key === 'email') {
    const list = str(value.to, 500).split(',').map((a) => a.trim()).filter(Boolean);
    const isEmail = (a: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a);
    next = { enabled: !!value.enabled, to: list.join(', '), user: str(value.user, 200), host: str(value.host, 200), port: str(value.port, 5),
      // Google shows app passwords with spaces. An empty box means: keep the saved one.
      password: String(value.password ?? '').replace(/\s+/g, '').slice(0, 200) || setting('email').password };
    if (!list.every(isEmail)) return fail('Check the “Send to” address.');
    if (next.enabled && !next.host) return fail('Add the mail server, such as smtp.gmail.com.');
    if (next.enabled && !['465', '587', '25', '2525'].includes(next.port)) return fail('Use port 465 or 587.');
    if (next.enabled && next.user && !next.password && !process.env.SMTP_PASSWORD) return fail('Add the app password for the sending account.');
    if (next.enabled && !next.user && !/^(localhost|127\.0\.0\.1)$/.test(next.host)) return fail('Add the email account that sends the message.');
  } else if (key === 'menus') {
    next = { header: links(value.header), footer: links(value.footer) };
    for (const m of [...next.header, ...next.footer]) {
      if (!m.label) return fail('Every menu item needs a label.');
      if (!safeHref(m.href)) return fail(`Check the link for “${m.label}”. Use a page address like /coupon/ or a full https:// link.`);
    }
  } else if (key === 'offers') {
    next = {
      checks: (value.checks ?? []).slice(0, 20).map((c: any) => ({ name: str(c.name, 100), price: str(c.price, 30), note: str(c.note, 120), href: str(c.href) })),
      coupons: (value.coupons ?? []).slice(0, 40).map((c: any) => ({ value: str(c.value, 30), title: str(c.title, 120), detail: str(c.detail, 400) })),
    };
    for (const c of next.checks) if (c.href && !safeHref(c.href)) return fail(`Check the link for “${c.name}”.`);
  } else if (key === 'texts') {
    next = Object.fromEntries(Object.keys(defaults.texts).map((k) => [k, str(value[k], 500)]));
  } else if (key === 'seo') {
    next = { titleSuffix: String(value.titleSuffix ?? '').slice(0, 60), defaultDescription: str(value.defaultDescription, 400), ogImage: str(value.ogImage), hideFromSearch: !!value.hideFromSearch };
  } else if (key === 'reviews') {
    next = { enabled: !!value.enabled, heading: str(value.heading, 120), text: str(value.text, 500), code: str(value.code, 50000) };
  } else {
    next = { head: str(value.head, 50000), body: str(value.body, 50000), footer: str(value.footer, 50000) };
  }
  db().prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(next));
  return saved();
}

/* Pages, services and blog posts */
const cleanTags = (v: unknown) => tagList(str(v, 600)).slice(0, 20).join(', ');
const seoFields = (v: any) => ({ tags: cleanTags(v.tags), seoTitle: str(v.seoTitle, 200), seoDescription: str(v.seoDescription, 500), ogImage: str(v.ogImage), noindex: v.noindex ? 1 : 0 });
const RESERVED = ['admin', 'uploads', 'category', 'tag', 'service', 'auto-services', 'coupon', 'coupons', 'contact', 'contacts', 'blog', '_next', 'sitemap-xml', 'robots-txt'];
const plain = (html: string) => sanitizeHtml(html.replace(/<(\/(p|h[1-6]|li|td|th|div|blockquote)|br\s*\/?)>/gi, '$& '), { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, ' ').trim();

/** Cleans the HTML in extra sections and drops links that are not normal links. */
function tidyData(data: any) {
  const d = { ...(data ?? {}) };
  if (Array.isArray(d.blocks)) d.blocks = d.blocks.slice(0, 60).map((b: any) => ({ ...b, html: cleanHtml(String(b.html ?? '')), href: safeHref(str(b.href)) }));
  if (Array.isArray(d.spots)) d.spots = d.spots.slice(0, 12).map((s: any) => ({ name: str(s.name, 80), price: str(s.price, 30), href: safeHref(str(s.href)), ...Object.fromEntries(['x', 'y'].map((k) => [k, String(Math.min(100, Math.max(0, parseFloat(s[k]) || 0)))])) }));
  return d;
}

export async function savePage(id: number | null, v: any): Promise<Result> {
  await requireAdmin();
  const old = id ? (db().prepare('SELECT * FROM pages WHERE id = ?').get(id) as any) : null;
  if (id && !old) return fail('This page no longer exists.');
  const title = str(v.title, 200);
  if (!title) return fail('Add a page title.');
  let path = old?.path;
  if (!old || old.template === 'custom') {
    const parts = str(v.path || title, 200).split('/').map(slugify).filter(Boolean);
    path = `/${parts.join('/')}`;
    if (!parts.length) return fail('Add an address for the page, such as financing.');
    if (RESERVED.includes(parts[0])) return fail(`The address ${path}/ is used by another part of the site. Choose a different one.`);
    if (parts.length === 1 && db().prepare('SELECT 1 FROM posts WHERE slug = ?').get(parts[0])) return fail(`A blog post already uses ${path}/. Choose a different address.`);
  }
  const row = {
    path, title, intro: str(v.intro, 1000), image: str(v.image), content: cleanHtml(String(v.content ?? '')),
    data: JSON.stringify(tidyData(v.data)), updatedAt: now(), ...seoFields(v),
    status: old?.template === 'home' ? 'published' : v.status === 'draft' ? 'draft' : 'published',
  };
  try {
    if (old) db().prepare('UPDATE pages SET path=@path,title=@title,intro=@intro,image=@image,content=@content,data=@data,status=@status,tags=@tags,seoTitle=@seoTitle,seoDescription=@seoDescription,ogImage=@ogImage,noindex=@noindex,updatedAt=@updatedAt WHERE id=@id').run({ ...row, id });
    else {
      const r = db().prepare('INSERT INTO pages (path,title,intro,image,content,data,status,tags,seoTitle,seoDescription,ogImage,noindex,updatedAt) VALUES (@path,@title,@intro,@image,@content,@data,@status,@tags,@seoTitle,@seoDescription,@ogImage,@noindex,@updatedAt)').run(row);
      return saved({ goto: `/admin/pages/${r.lastInsertRowid}/` });
    }
  } catch (e) {
    if (isUnique(e)) return fail(`Another page already uses ${path}/. Choose a different address.`);
    throw e;
  }
  return saved();
}

export async function saveService(id: number | null, v: any): Promise<Result> {
  await requireAdmin();
  const title = str(v.title, 200);
  if (!title) return fail('Add a service name.');
  const slug = slugify(str(v.slug || title, 120));
  if (!slug) return fail('Add an address for the service.');
  const row = {
    slug, title, summary: str(v.summary, 500), image: str(v.image), content: cleanHtml(String(v.content ?? '')), scene: ['brakes', 'suspension', 'full'].includes(v.scene) ? v.scene : '',
    sort: Number(v.sort) || 0, status: v.status === 'draft' ? 'draft' : 'published', updatedAt: now(), ...seoFields(v),
  };
  try {
    if (id) db().prepare('UPDATE services SET slug=@slug,title=@title,summary=@summary,image=@image,content=@content,scene=@scene,sort=@sort,status=@status,tags=@tags,seoTitle=@seoTitle,seoDescription=@seoDescription,ogImage=@ogImage,noindex=@noindex,updatedAt=@updatedAt WHERE id=@id').run({ ...row, id });
    else {
      const r = db().prepare('INSERT INTO services (slug,title,summary,image,content,scene,sort,status,tags,seoTitle,seoDescription,ogImage,noindex,updatedAt) VALUES (@slug,@title,@summary,@image,@content,@scene,@sort,@status,@tags,@seoTitle,@seoDescription,@ogImage,@noindex,@updatedAt)').run(row);
      return saved({ goto: `/admin/services/${r.lastInsertRowid}/` });
    }
  } catch (e) {
    if (isUnique(e)) return fail('Another service already uses that address. Choose a different one.');
    throw e;
  }
  return saved();
}

export async function savePost(id: number | null, v: any): Promise<Result> {
  await requireAdmin();
  const title = str(v.title, 250);
  if (!title) return fail('Add a title.');
  const slug = slugify(str(v.slug || title, 200));
  if (!slug) return fail('Add an address for the post.');
  if (RESERVED.includes(slug) || db().prepare('SELECT 1 FROM pages WHERE path = ?').get(`/${slug}`)) return fail(`The address /${slug}/ is already used by a page. Choose a different one.`);
  const date = new Date(v.publishedAt || Date.now());
  if (isNaN(+date)) return fail('Check the publish date.');
  const content = cleanHtml(String(v.content ?? ''));
  const row = {
    slug, title, content, excerpt: str(v.excerpt, 500) || plain(content).slice(0, 155), cover: str(v.cover), category: str(v.category, 80) || 'Auto care',
    status: v.status === 'published' ? 'published' : 'draft', publishedAt: date.toISOString(), updatedAt: now(), ...seoFields(v),
  };
  try {
    if (id) db().prepare('UPDATE posts SET slug=@slug,title=@title,content=@content,excerpt=@excerpt,cover=@cover,category=@category,status=@status,publishedAt=@publishedAt,tags=@tags,seoTitle=@seoTitle,seoDescription=@seoDescription,ogImage=@ogImage,noindex=@noindex,updatedAt=@updatedAt WHERE id=@id').run({ ...row, id });
    else {
      const r = db().prepare('INSERT INTO posts (slug,title,content,excerpt,cover,category,status,publishedAt,tags,seoTitle,seoDescription,ogImage,noindex,updatedAt) VALUES (@slug,@title,@content,@excerpt,@cover,@category,@status,@publishedAt,@tags,@seoTitle,@seoDescription,@ogImage,@noindex,@updatedAt)').run(row);
      return saved({ goto: `/admin/blog/${r.lastInsertRowid}/` });
    }
  } catch (e) {
    if (isUnique(e)) return fail('Another post already uses that address. Choose a different one.');
    throw e;
  }
  return saved();
}

export async function removeRow(table: 'pages' | 'services' | 'posts' | 'inquiries', id: number) {
  await requireAdmin();
  if (!['pages', 'services', 'posts', 'inquiries'].includes(table)) return;
  db().prepare(`DELETE FROM ${table} WHERE id = ?${table === 'pages' ? " AND template = 'custom'" : ''}`).run(id);
  revalidatePath('/', 'layout');
  redirect(`/admin/${table === 'posts' ? 'blog' : table}/`);
}

export async function saveSeoRow(table: 'pages' | 'services' | 'posts', id: number, v: any): Promise<Result> {
  await requireAdmin();
  if (!['pages', 'services', 'posts'].includes(table)) return fail('Unknown page.');
  db().prepare(`UPDATE ${table} SET tags = ?, seoTitle = ?, seoDescription = ?, noindex = ? WHERE id = ?`).run(cleanTags(v.tags), str(v.seoTitle, 200), str(v.seoDescription, 500), v.noindex ? 1 : 0, id);
  return saved();
}

export async function saveInquiry(id: number, v: any): Promise<Result> {
  await requireAdmin();
  const status = ['new', 'contacted', 'booked', 'closed', 'spam'].includes(v.status) ? v.status : 'new';
  db().prepare('UPDATE inquiries SET status = ?, notes = ? WHERE id = ?').run(status, str(v.notes, 4000), id);
  return saved();
}

export async function testEmail(): Promise<Result> {
  await requireAdmin();
  const e = setting('email');
  if (!e.enabled) return fail('Turn on “Email me new inquiries” and save first.');
  try {
    await sendTest();
    return { ok: true, message: `Test sent to ${e.to || setting('site').email}. If it does not arrive, look in the spam folder.` };
  } catch (error) {
    return fail(explain(error));
  }
}

export async function uploadImage(form: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = form.get('file');
  if (!(file instanceof File) || !file.size) return { error: 'Choose an image first.' };
  try {
    return { url: await saveImage(new Uint8Array(await file.arrayBuffer()), file.name) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/* Import the original posts from the current WordPress site */
const SOURCE = (process.env.WP_SOURCE || 'https://www.temeculaautocare.com').replace(/\/$/, '');
const decode = (html: string) => plain(html).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');

function tidy(html: string) {
  let out = html.replace(/<\/?div[^>]*>/g, '');
  // Several originals use h5 and h6 for section headings. Move them up so the outline is right.
  if (!/<h2/i.test(out)) out = out.replace(/<(\/?)h5/gi, '<$1h2').replace(/<(\/?)h6/gi, '<$1h3');
  out = out.replace(/href="https?:\/\/(www\.)?temeculaautocare\.com\/?([^"]*)"/gi, (_m, _w, rest) => `href="/${rest}"`);
  return cleanHtml(out);
}

export async function importPosts(): Promise<Result> {
  await requireAdmin();
  let list: any[] = [];
  try {
    for (let page = 1; page < 50; page++) {
      const r = await fetch(`${SOURCE}/wp-json/wp/v2/posts?per_page=50&page=${page}&_embed=1`, { signal: AbortSignal.timeout(30000), cache: 'no-store' });
      if (r.status === 400 && page > 1) break; // past the last page
      if (!r.ok) return fail(`The current site answered with error ${r.status}. Nothing was changed.`);
      const batch = await r.json();
      if (!Array.isArray(batch)) return fail('The current site did not send a list of posts. Nothing was changed.');
      list = list.concat(batch);
      if (batch.length < 50) break;
    }
  } catch {
    return fail(`Could not reach ${SOURCE}. Check that the WordPress site is still online, then try again. Nothing was changed.`);
  }
  if (!list.length) return fail('No posts were found on the current site.');
  let photos = 0;
  const upsert = db().prepare(`INSERT INTO posts (slug,title,excerpt,content,cover,category,status,publishedAt,seoDescription,updatedAt)
    VALUES (@slug,@title,@excerpt,@content,@cover,@category,'published',@publishedAt,@excerpt,@updatedAt)
    ON CONFLICT(slug) DO UPDATE SET title=excluded.title, content=excluded.content, publishedAt=excluded.publishedAt, updatedAt=excluded.updatedAt,
      cover=CASE WHEN posts.cover='' THEN excluded.cover ELSE posts.cover END`);
  for (const p of list) {
    const slug = slugify(String(p.slug));
    const existing = db().prepare('SELECT cover FROM posts WHERE slug = ?').get(slug) as { cover: string } | undefined;
    const image = p._embedded?.['wp:featuredmedia']?.[0]?.source_url;
    let cover = '';
    if (image && !existing?.cover && new URL(image, SOURCE).hostname.replace(/^www\./, '') === new URL(SOURCE).hostname.replace(/^www\./, '')) {
      try {
        const r = await fetch(new URL(image, SOURCE), { signal: AbortSignal.timeout(20000) });
        if (r.ok) { cover = await saveImage(new Uint8Array(await r.arrayBuffer()), new URL(image, SOURCE).pathname); photos++; }
      } catch { /* the post is still imported, without its photo */ }
    }
    const term = decode(p._embedded?.['wp:term']?.[0]?.[0]?.name ?? 'Auto Care');
    const category = /^break repair$/i.test(term) ? 'Brake repair' : term.charAt(0) + term.slice(1).toLowerCase();
    const text = decode(p.content?.rendered ?? '');
    const excerpt = text.length > 155 ? `${text.slice(0, 152).replace(/\s+\S*$/, '')}…` : text;
    upsert.run({ slug, title: decode(p.title?.rendered ?? slug), excerpt, content: tidy(p.content?.rendered ?? ''), cover, category, publishedAt: new Date(p.date).toISOString(), updatedAt: now() });
  }
  return saved({ message: `Imported ${list.length} posts and ${photos} photos.` });
}
