import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import type { Page } from '@/lib/content';
import { db } from '@/lib/db';

export default async function Pages() {
  await requireAdmin();
  const rows = db().prepare('SELECT * FROM pages ORDER BY id').all() as Page[];
  return (
    <>
      <div className="head"><h1>Pages</h1><Link className="abtn abtn-main" href="/admin/pages/new/">Add a page</Link></div>
      <section className="panel"><ul className="rows">
        {rows.map((p) => (
          <li key={p.id}><Link href={`/admin/pages/${p.id}/`}><b>{p.title}</b><span>{p.path === '/' ? '/' : `${p.path}/`}</span></Link>{p.status === 'draft' && <span className="tag">draft</span>}{p.noindex === 1 && <span className="tag">hidden from search</span>}</li>
        ))}
      </ul></section>
    </>
  );
}
