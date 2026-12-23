import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { formatDate, type Inquiry } from '@/lib/content';
import { db } from '@/lib/db';

const STATUSES = ['new', 'contacted', 'booked', 'closed', 'spam'];

export default async function Inquiries({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const { status = '', q = '' } = await searchParams;
  const like = `%${q}%`;
  const rows = db().prepare(`SELECT * FROM inquiries WHERE ${status ? 'status = @status' : "status != 'spam'"} AND (name LIKE @like OR email LIKE @like OR phone LIKE @like OR vehicle LIKE @like OR message LIKE @like) ORDER BY id DESC LIMIT 500`)
    .all(status ? { status, like } : { like }) as Inquiry[];
  return (
    <>
      <div className="head"><h1>Inquiries</h1><a className="abtn" href="/admin/inquiries/export/">Download as CSV</a></div>
      <div className="filters">
        <nav aria-label="Filter by status">
          <Link href="/admin/inquiries/" aria-current={!status ? 'page' : undefined}>All</Link>
          {STATUSES.map((s) => <Link key={s} href={`/admin/inquiries/?status=${s}`} aria-current={status === s ? 'page' : undefined}>{s[0].toUpperCase() + s.slice(1)}</Link>)}
        </nav>
        <form>{status && <input type="hidden" name="status" value={status} />}<input name="q" type="search" defaultValue={q} placeholder="Search inquiries" aria-label="Search inquiries" /></form>
      </div>
      <section className="panel">
        {rows.length ? (
          <ul className="rows">{rows.map((i) => (
            <li key={i.id}><Link href={`/admin/inquiries/${i.id}/`}><b>{i.name}{i.vehicle && <em> {i.vehicle}</em>}</b><span className="clip">{i.message}</span></Link><span className={`tag tag-${i.status}`}>{i.status}</span><time>{formatDate(i.createdAt)}</time></li>
          ))}</ul>
        ) : <p>{status || q ? 'No inquiries match. Clear the filter to see all of them.' : 'Messages from the contact form will appear here.'}</p>}
      </section>
    </>
  );
}
