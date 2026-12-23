'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Photo } from './Photo';

type Item = { id: number; slug: string; title: string; summary: string; image: string };

/** Wide screens: pointing at a service opens its photo through a round sight. Phones: compact rows with a photo each. */
export function ServiceExplorer({ services, level: H }: { services: Item[]; level: 'h2' | 'h3' }) {
  const [on, setOn] = useState(0);
  return (
    <ul className="explorer">
      {services.map((s, i) => (
        <li key={s.id} data-on={i === on || undefined}>
          <Link href={`/auto-services/${s.slug}/`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}>
            <div className="explorer-text"><H>{s.title}</H><p>{s.summary}</p></div>
            {s.image && <div className="explorer-photo"><Photo src={s.image} sizes="(max-width: 859px) 30vw, 46vw" /></div>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
