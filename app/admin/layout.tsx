import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/instrument-sans';
import './admin.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Dashboard, Temecula Accurate Auto Care', robots: { index: false, follow: false }, icons: { icon: '/favicon.svg' } };

export default function AdminRoot({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
