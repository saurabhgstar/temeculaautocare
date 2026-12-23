import { setting } from '@/lib/content';

export const dynamic = 'force-dynamic';

// Browsers and apps that ask for /favicon.ico directly get the same icon as everyone else.
export function GET() {
  return new Response(null, { status: 302, headers: { Location: setting('site').favicon || '/icons/favicon.ico', 'Cache-Control': 'public, max-age=300' } });
}
