import type { Metadata } from 'next';
import sanitizeHtml from 'sanitize-html';
import { db } from './db';
import { HOME_SECTIONS, homeData, settings as defaults } from './seed';

export const SITE_URL = (process.env.SITE_URL || 'https://www.temeculaautocare.com').replace(/\/$/, '');

export type SettingKey = keyof typeof defaults;
export type Settings = typeof defaults;

export function setting<K extends SettingKey>(key: K): Settings[K] {
  const row = db().prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined;
  return { ...defaults[key], ...(row ? JSON.parse(row.value) : {}) };
}

type Seo = { tags: string; seoTitle: string; seoDescription: string; ogImage: string; noindex: number };
export type Page = Seo & { id: number; path: string; title: string; template: string; status: string; image: string; intro: string; content: string; data: string; updatedAt: string };
export type Service = Seo & { id: number; slug: string; title: string; summary: string; image: string; content: string; scene: string; sort: number; status: string; updatedAt: string };
export type Post = Seo & { id: number; slug: string; title: string; excerpt: string; content: string; cover: string; category: string; status: string; publishedAt: string; updatedAt: string };
export type Inquiry = { id: number; name: string; email: string; phone: string; vehicle: string; message: string; status: string; notes: string; emailed: string; createdAt: string };

export const getPage = (path: string) =>
  db().prepare("SELECT * FROM pages WHERE path = ? AND status = 'published'").get(path) as Page | undefined;
export const getServices = () =>
  db().prepare("SELECT * FROM services WHERE status = 'published' ORDER BY sort, id").all() as Service[];
/** Just what the service list needs, as plain objects the browser part can receive. */
export const serviceList = () => getServices().map(({ id, slug, title, summary, image }) => ({ id, slug, title, summary, image }));
export const getService = (slug: string) =>
  db().prepare("SELECT * FROM services WHERE slug = ? AND status = 'published'").get(slug) as Service | undefined;
// Posts dated in the future stay hidden until their date.
const LIVE = "status = 'published' AND datetime(publishedAt) <= datetime('now')";
export const getPosts = (limit = 500) =>
  db().prepare(`SELECT * FROM posts WHERE ${LIVE} ORDER BY publishedAt DESC LIMIT ?`).all(limit) as Post[];
export const getPost = (slug: string) =>
  db().prepare(`SELECT * FROM posts WHERE slug = ? AND ${LIVE}`).get(slug) as Post | undefined;

export type HomeData = typeof homeData;
/** Saved home page content, with anything added in a newer version filled in. */
export function homeContent(raw: string): HomeData {
  const d = { ...homeData, ...JSON.parse(raw || '{}') };
  const known = (d.order as HomeData['order']).filter((o) => o.id in HOME_SECTIONS);
  d.order = [...known, ...homeData.order.filter((o) => !known.some((k) => k.id === o.id))];
  return d;
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
// The current site spells this category "break-repair"; keep its address so links to it still work.
export const categorySlug = (c: string) => (c === 'Brake repair' ? 'break-repair' : slugify(c));

export const telHref = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return `tel:+${digits.length === 10 ? '1' : ''}${digits}`;
};

export const smsHref = (phone: string) => telHref(phone).replace('tel:', 'sms:');

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

export const cleanHtml = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2'],
    allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt', 'width', 'height', 'loading'], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'], ol: ['start'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel', 'sms'],
    // The page title is the only h1.
    transformTags: { h1: 'h2' },
  });

/** Allow normal links only: site paths, anchors, web, phone and email. */
export const safeHref = (href: string) => (/^(\/(?!\/)|#|https?:\/\/|tel:|sms:|mailto:)/i.test(href.trim()) ? href.trim() : '');

export const tagList = (tags?: string) => [...new Set((tags || '').split(',').map((t) => t.trim()).filter(Boolean))];

/** Google shows about 60 characters, so the suffix is only added when it fits. */
export const withSuffix = (title: string, suffix: string) => (title.length + suffix.length <= 65 ? title + suffix : title);

export function meta(row: Partial<Seo> & { title: string }, path: string, extra: Metadata = {}): Metadata {
  const seo = setting('seo');
  const title = withSuffix(row.seoTitle || row.title, seo.titleSuffix);
  const description = row.seoDescription || seo.defaultDescription;
  const image = row.ogImage || seo.ogImage || '/share.jpg';
  const url = path === '/' ? '/' : `${path.replace(/\/$/, '')}/`;
  return {
    title,
    description,
    keywords: tagList(row.tags).length ? tagList(row.tags) : undefined,
    alternates: { canonical: url },
    robots: row.noindex || seo.hideFromSearch ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, siteName: setting('site').name, images: [image], type: 'website', locale: 'en_US' },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    ...extra,
  };
}

export const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });
