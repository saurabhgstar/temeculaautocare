import type { MetadataRoute } from 'next';
import { SITE_URL, getPosts, getServices, type Page } from '@/lib/content';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = db().prepare("SELECT * FROM pages WHERE status = 'published' AND noindex = 0").all() as Page[];
  const item = (path: string, updatedAt: string) => ({ url: `${SITE_URL}${path}`, lastModified: updatedAt });
  return [
    ...pages.map((p) => item(p.path === '/' ? '/' : `${p.path}/`, p.updatedAt)),
    ...getServices().filter((s) => !s.noindex).map((s) => item(`/auto-services/${s.slug}/`, s.updatedAt)),
    ...getPosts().filter((p) => !p.noindex).map((p) => item(`/${p.slug}/`, p.updatedAt)),
  ];
}
