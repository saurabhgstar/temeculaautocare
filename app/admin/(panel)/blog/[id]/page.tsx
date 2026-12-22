import Link from 'next/link';
import { notFound } from 'next/navigation';
import { savePost } from '@/app/admin/actions';
import { DeleteButton } from '@/components/admin/bits';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { seoFields } from '@/lib/admin-fields';
import { requireAdmin } from '@/lib/auth';
import type { Post } from '@/lib/content';
import { db } from '@/lib/db';

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = id === 'new' ? null : (db().prepare('SELECT * FROM posts WHERE id = ?').get(Number(id)) as Post | undefined);
  if (p === undefined) notFound();
  const cats = (db().prepare('SELECT DISTINCT category FROM posts ORDER BY category').all() as { category: string }[]).map((c) => c.category);
  return (
    <>
      <p className="crumb"><Link href="/admin/blog/">All posts</Link></p>
      <div className="head"><h1>{p?.title ?? 'Write a post'}</h1><div className="head-actions">
        {p?.status === 'published' && <a className="abtn" href={`/${p.slug}/`} target="_blank" rel="noopener">View post</a>}
        {p && <DeleteButton table="posts" id={p.id} what="post" />}
      </div></div>
      <FieldsForm key={id} action={savePost.bind(null, p?.id ?? null)} button={p ? 'Save changes' : 'Create post'}
        value={p ? { ...p, noindex: !!p.noindex } : { status: 'draft', category: cats[0] ?? 'Auto care', publishedAt: new Date().toISOString() }}
        fields={[
          { key: 'title', label: 'Title' },
          { key: 'content', label: 'Content', type: 'html' },
          { key: 'excerpt', label: 'Excerpt', type: 'textarea', help: 'Shown in post lists. Leave empty to use the start of the post.' },
          { key: 'cover', label: 'Cover photo', type: 'image', help: 'Best at 1600 by 720 pixels.' },
          { key: 'category', label: 'Category', help: cats.length ? `In use: ${cats.join(', ')}. Type a new name to add one.` : undefined },
          { key: 'slug', label: 'Address', help: 'Leave empty to use the title. Changing it on a published post breaks existing links to that post.' },
          { key: 'status', label: 'Visibility', type: 'select', options: [{ value: 'draft', label: 'Draft, hidden from visitors' }, { value: 'published', label: 'Published' }] },
          { key: 'publishedAt', label: 'Publish date', type: 'datetime', help: 'A published post with a future date appears on the site at that time.' },
          ...seoFields(`/${p?.slug ?? ''}/`.replace('//', '/')),
        ]} />
    </>
  );
}
