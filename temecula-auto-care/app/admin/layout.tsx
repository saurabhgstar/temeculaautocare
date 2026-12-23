import '@fontsource-variable/saira/wdth.css';
import '@fontsource-variable/instrument-sans';
import './admin.css';
import type { Metadata } from 'next';
import { icons } from '@/lib/icons';
import type { ReactNode } from 'react';

export const dynamic = 'force-dynamic';
export const generateMetadata = (): Metadata => ({ title: 'Dashboard, Temecula Accurate Auto Care', robots: { index: false, follow: false }, icons: icons() });

export default function AdminRoot({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
