import Link from 'next/link';
import { notFound } from 'next/navigation';
import { saveInquiry } from '@/app/admin/actions';
import { DeleteButton } from '@/components/admin/bits';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { requireAdmin } from '@/lib/auth';
import { telHref, type Inquiry } from '@/lib/content';
import { db } from '@/lib/db';

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const i = db().prepare('SELECT * FROM inquiries WHERE id = ?').get(Number((await params).id)) as Inquiry | undefined;
  if (!i) notFound();
  return (
    <>
      <p className="crumb"><Link href="/admin/inquiries/">All inquiries</Link></p>
      <div className="head"><h1>{i.name}</h1><DeleteButton table="inquiries" id={i.id} what="inquiry" /></div>
      <section className="panel">
        <dl className="facts">
          <div><dt>Email</dt><dd><a href={`mailto:${i.email}`}>{i.email}</a></dd></div>
          {i.phone && <div><dt>Phone</dt><dd><a href={telHref(i.phone)}>{i.phone}</a></dd></div>}
          {i.vehicle && <div><dt>Vehicle</dt><dd>{i.vehicle}</dd></div>}
          <div><dt>Received</dt><dd>{new Date(i.createdAt).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Los_Angeles' })} (Pacific time)</dd></div>
          {i.emailed && <div><dt>Email alert</dt><dd>{i.emailed === 'sent' ? 'Sent' : <span className="note-bad">Not sent. {i.emailed.replace('failed: ', '')}</span>}</dd></div>}
        </dl>
        <p className="message">{i.message}</p>
      </section>
      <FieldsForm action={saveInquiry.bind(null, i.id)} value={{ status: i.status, notes: i.notes }} fields={[
        { key: 'status', label: 'Status', type: 'select', options: ['new', 'contacted', 'booked', 'closed', 'spam'].map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) })) },
        { key: 'notes', label: 'Private notes', type: 'textarea', rows: 5, help: 'Only visible in this dashboard.' },
      ]} />
    </>
  );
}
