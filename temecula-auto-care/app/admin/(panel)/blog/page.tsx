import Link from 'next/link';
import { ImportButton } from '@/components/admin/bits';
import { requireAdmin } from '@/lib/auth';
import { formatDate, type Post } from '@/lib/content';
import { db } from '@/lib/db';

export default async function Blog() {
  await requireAdmin();
  const rows = db().prepare('SELECT * FROM posts ORDER BY publishedAt DESC').all() as Post[];
  return (
    <>
      <div className="head"><h1>Blog</h1><Link className="abtn abtn-main" href="/admin/blog/new/">Write a post</Link></div>
      <section className="panel">
        {rows.length ? <ul className="rows">
          {rows.map((p) => (
            <li key={p.id}><Link href={`/admin/blog/${p.id}/`}><b>{p.title}</b><span>{p.category}</span></Link>
              {p.status === 'draft' ? <span className="tag">draft</span> : +new Date(p.publishedAt) > Date.now() && <span className="tag">scheduled</span>}
              <time>{formatDate(p.publishedAt)}</time></li>
          ))}
        </ul> : <p>There are no posts yet. Write the first one, or import them from the current site.</p>}
      </section>
      <ImportButton />
    </>
  );
}
