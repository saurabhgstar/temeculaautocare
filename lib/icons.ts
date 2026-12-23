import type { Metadata } from 'next';
import { setting } from './content';

/** The favicon set in Site settings, or the icons made from the logo. */
export function icons(): Metadata['icons'] {
  const own = setting('site').favicon;
  if (own) return { icon: [{ url: own }], apple: own };
  return {
    icon: [
      { url: '/icons/favicon.ico', sizes: '48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-touch-icon.png',
  };
}
