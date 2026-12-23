import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import type { Service } from '@/lib/content';
import { db } from '@/lib/db';

export default async function Services() {
  await requireAdmin();
  const rows = db().prepare('SELECT * FROM services ORDER BY sort, id').all() as Service[];
  return (
    <>
      <div className="head"><h1>Services</h1><Link className="abtn abtn-main" href="/admin/services/new/">Add a service</Link></div>
      <section className="panel"><ul className="rows">
        {rows.map((s) => <li key={s.id}><Link href={`/admin/services/${s.id}/`}><b>{s.title}</b><span>/auto-services/{s.slug}/</span></Link>{s.status === 'draft' && <span className="tag">draft</span>}</li>)}
      </ul></section>
    </>
  );
}
