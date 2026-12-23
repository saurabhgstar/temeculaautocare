import Link from 'next/link';
import { notFound } from 'next/navigation';
import { savePage } from '@/app/admin/actions';
import { DeleteButton } from '@/components/admin/bits';
import { FieldsForm, type Field } from '@/components/admin/FieldsForm';
import { homeFields, pageData, seoFields, statusField } from '@/lib/admin-fields';
import { requireAdmin } from '@/lib/auth';
import { homeContent, type Page } from '@/lib/content';
import { db } from '@/lib/db';

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const page = id === 'new' ? null : (db().prepare('SELECT * FROM pages WHERE id = ?').get(Number(id)) as Page | undefined);
  if (page === undefined) notFound();
  const custom = !page || page.template === 'custom';
  const home = page?.template === 'home';
  const url = page ? (page.path === '/' ? '/' : `${page.path}/`) : '/';
  const fields: Field[] = [
    { key: 'title', label: 'Page title' },
    ...(custom ? [{ key: 'path', label: 'Address', help: 'For example, financing becomes temeculaautocare.com/financing/. Leave empty to use the title.' }] : []),
    ...(home ? [homeFields] : [{ key: 'intro', label: 'Intro under the title', type: 'textarea' } as Field]),
    { key: 'image', label: 'Photo', type: 'image', help: home ? 'Shown beside the reasons to choose the shop.' : 'Shown behind the page title. Best at 1600 by 900 pixels.' },
    { key: 'content', label: custom ? 'Content' : 'Extra content', type: 'html', help: custom ? undefined : 'Optional. Shown below the built-in sections.' },
    ...(home ? [] : [pageData, statusField]),
    ...seoFields(url),
  ];
  const value = page ? { ...page, noindex: !!page.noindex, data: home ? homeContent(page.data) : JSON.parse(page.data) } : { status: 'draft', data: {} };
  return (
    <>
      <p className="crumb"><Link href="/admin/pages/">All pages</Link></p>
      <div className="head"><h1>{page?.title ?? 'Add a page'}</h1><div className="head-actions">
        {page?.status === 'published' && <a className="abtn" href={url} target="_blank" rel="noopener">View page</a>}
        {page && custom && <DeleteButton table="pages" id={page.id} what="page" />}
      </div></div>
      <FieldsForm key={id} fields={fields} value={value} action={savePage.bind(null, page?.id ?? null)} button={page ? 'Save changes' : 'Create page'} />
    </>
  );
}
