'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useTransition } from 'react';
import { CodeXml, FileText, Inbox, LayoutDashboard, ListTree, Mail, Newspaper, Search, Settings, Star, Ticket, Type, Wrench } from 'lucide-react';
import { importPosts, removeRow, testEmail } from '@/app/admin/actions';

const NAV = [
  ['/admin/', 'Overview', LayoutDashboard], ['/admin/inquiries/', 'Inquiries', Inbox], ['/admin/pages/', 'Pages', FileText],
  ['/admin/services/', 'Services', Wrench], ['/admin/blog/', 'Blog', Newspaper], ['/admin/offers/', 'Prices and coupons', Ticket],
  ['/admin/text/', 'Site text', Type], ['/admin/menus/', 'Menus', ListTree], ['/admin/seo/', 'SEO', Search], ['/admin/reviews/', 'Google Reviews', Star],
  ['/admin/email/', 'Email alerts', Mail], ['/admin/code/', 'Custom code', CodeXml], ['/admin/settings/', 'Site settings', Settings],
] as const;

export function AdminNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard">
      {NAV.map(([href, label, Icon]) => (
        <Link key={href} href={href} aria-current={(href === '/admin/' ? path === href : path.startsWith(href)) ? 'page' : undefined}>
          <Icon size={18} aria-hidden /> {label}{href === '/admin/inquiries/' && unread > 0 && <b aria-label={`${unread} new`}>{unread}</b>}
        </Link>
      ))}
    </nav>
  );
}

export function DeleteButton({ table, id, what }: { table: 'pages' | 'services' | 'posts' | 'inquiries'; id: number; what: string }) {
  const [ask, setAsk] = useState(false);
  const [busy, start] = useTransition();
  if (!ask) return <button type="button" className="abtn abtn-danger" onClick={() => setAsk(true)}>Delete {what}</button>;
  return (
    <span className="confirm" role="alert">Delete this {what} for good?{' '}
      <button type="button" className="abtn abtn-danger" disabled={busy} onClick={() => start(() => removeRow(table, id))}>Delete</button>{' '}
      <button type="button" className="abtn" onClick={() => setAsk(false)}>Keep it</button>
    </span>
  );
}

export function TestEmailButton() {
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, start] = useTransition();
  return (
    <div className="panel import test-email">
      <div><h2>Check that it works</h2><p>Save your settings first, then send yourself a test.</p>
        {note && <p role="status" className={note.ok ? 'note-ok' : 'note-bad'}>{note.text}</p>}</div>
      <button type="button" className="abtn" disabled={busy} onClick={() => start(async () => { setNote(null); const r = await testEmail(); setNote(r.ok ? { ok: true, text: r.message! } : { ok: false, text: r.error }); })}>{busy ? 'Sending…' : 'Send a test email'}</button>
    </div>
  );
}

export function ImportButton() {
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [ask, setAsk] = useState(false);
  const [busy, start] = useTransition();
  const run = () => start(async () => {
    const r = await importPosts();
    setAsk(false);
    setNote(r.ok ? { ok: true, text: r.message! } : { ok: false, text: r.error });
  });
  return (
    <div className="panel import">
      <div><h2>Bring over the original posts</h2><p>Copies every post and its photo from the current WordPress site. Do this before the domain moves to this site. Posts with the same address are replaced.</p>
        {note && <p role="status" className={note.ok ? 'note-ok' : 'note-bad'}>{note.text}</p>}</div>
      {ask ? <span className="confirm">Replace matching posts?{' '}<button type="button" className="abtn abtn-main" disabled={busy} onClick={run}>{busy ? 'Importing…' : 'Import posts'}</button>{' '}<button type="button" className="abtn" disabled={busy} onClick={() => setAsk(false)}>Cancel</button></span>
        : <button type="button" className="abtn" onClick={() => setAsk(true)}>Import from the current site</button>}
    </div>
  );
}
