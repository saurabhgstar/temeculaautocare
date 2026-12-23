import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/content';

export const dynamic = 'force-dynamic';

// "Hide from search" uses a noindex tag on each page, so crawlers must still be able to read the pages.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/admin/' }, sitemap: `${SITE_URL}/sitemap.xml` };
}
