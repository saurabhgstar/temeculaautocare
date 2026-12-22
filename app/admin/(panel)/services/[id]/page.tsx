import Link from 'next/link';
import { notFound } from 'next/navigation';
import { saveService } from '@/app/admin/actions';
import { DeleteButton } from '@/components/admin/bits';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { seoFields, statusField } from '@/lib/admin-fields';
import { requireAdmin } from '@/lib/auth';
import type { Service } from '@/lib/content';
import { db } from '@/lib/db';

export default async function EditService({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const s = id === 'new' ? null : (db().prepare('SELECT * FROM services WHERE id = ?').get(Number(id)) as Service | undefined);
  if (s === undefined) notFound();
  const url = `/auto-services/${s?.slug ?? ''}/`;
  return (
    <>
      <p className="crumb"><Link href="/admin/services/">All services</Link></p>
      <div className="head"><h1>{s?.title ?? 'Add a service'}</h1><div className="head-actions">
        {s?.status === 'published' && <a className="abtn" href={url} target="_blank" rel="noopener">View page</a>}
        {s && <DeleteButton table="services" id={s.id} what="service" />}
      </div></div>
      <FieldsForm key={id} action={saveService.bind(null, s?.id ?? null)} button={s ? 'Save changes' : 'Create service'}
        value={s ? { ...s, noindex: !!s.noindex } : { status: 'draft', sort: 99 }}
        fields={[
          { key: 'title', label: 'Service name' },
          { key: 'slug', label: 'Address', help: 'The last part of the page address. Leave empty to use the name.' },
          { key: 'summary', label: 'Short summary', type: 'textarea', help: 'Shown in the service lists and at the top of the page.' },
          { key: 'image', label: 'Photo', type: 'image', help: 'Shown in the service list and behind the page title. Best at 1600 by 900 pixels.' },
          { key: 'content', label: 'Content', type: 'html' },
          { key: 'scene', label: '3D animation', type: 'select', options: [{ value: '', label: 'None' }, { value: 'brakes', label: 'Brakes, taken apart' }, { value: 'suspension', label: 'Strut and suspension, taken apart' }, { value: 'full', label: 'Complete wheel' }] },
          { key: 'sort', label: 'Position in the list', help: 'Lower numbers come first.' },
          statusField, ...seoFields(url),
        ]} />
    </>
  );
}
