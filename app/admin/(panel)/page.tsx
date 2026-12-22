import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { formatDate, setting, type Inquiry } from '@/lib/content';
import { db } from '@/lib/db';

export default async function Overview() {
  await requireAdmin();
  const q = (sql: string) => (db().prepare(sql).get() as { n: number }).n;
  const recent = db().prepare("SELECT * FROM inquiries WHERE status != 'spam' ORDER BY id DESC LIMIT 5").all() as Inquiry[];
  const newCount = q("SELECT count(*) n FROM inquiries WHERE status = 'new'");
  const drafts = q("SELECT (SELECT count(*) FROM posts WHERE status='draft') + (SELECT count(*) FROM pages WHERE status='draft') + (SELECT count(*) FROM services WHERE status='draft') n");
  const noDesc = q("SELECT (SELECT count(*) FROM posts WHERE status='published' AND seoDescription='') + (SELECT count(*) FROM pages WHERE status='published' AND seoDescription='') + (SELECT count(*) FROM services WHERE status='published' AND seoDescription='') n");
  const unsent = q("SELECT count(*) n FROM inquiries WHERE emailed LIKE 'failed%' AND status = 'new'");
  const todo = [
    !setting('email').enabled && { text: 'Contact form messages are not being emailed to you yet.', href: '/admin/email/', link: 'Set up email alerts' },
    unsent > 0 && { text: `${unsent} new ${unsent === 1 ? 'inquiry was' : 'inquiries were'} not emailed to you.`, href: '/admin/email/', link: 'Check email alerts' },
    setting('seo').hideFromSearch && { text: 'The whole site is hidden from search engines.', href: '/admin/seo/', link: 'Change in SEO' },
    noDesc > 0 && { text: `${noDesc} published ${noDesc === 1 ? 'page has' : 'pages have'} no search description.`, href: '/admin/seo/', link: 'Add in SEO' },
    !setting('reviews').code && { text: 'The Google Reviews widget is not set up.', href: '/admin/reviews/', link: 'Add the widget code' },
    drafts > 0 && { text: `${drafts} ${drafts === 1 ? 'draft is' : 'drafts are'} waiting to be published.`, href: '/admin/blog/', link: 'Open the blog' },
  ].filter(Boolean) as { text: string; href: string; link: string }[];
  return (
    <>
      <h1>{newCount ? `You have ${newCount} new ${newCount === 1 ? 'inquiry' : 'inquiries'}` : 'No new inquiries'}</h1>
      <section className="panel">
        <h2>Latest inquiries</h2>
        {recent.length ? (
          <ul className="rows">{recent.map((i) => <li key={i.id}><Link href={`/admin/inquiries/${i.id}/`}><b>{i.name}</b><span className="clip">{i.message}</span></Link><span className={`tag tag-${i.status}`}>{i.status}</span><time>{formatDate(i.createdAt)}</time></li>)}</ul>
        ) : <p>Messages from the contact form will appear here.</p>}
      </section>
      {todo.length > 0 && <section className="panel"><h2>Worth a look</h2><ul className="rows">{todo.map((t) => <li key={t.text}><span className="grow">{t.text}</span><Link href={t.href}>{t.link}</Link></li>)}</ul></section>}
    </>
  );
}
