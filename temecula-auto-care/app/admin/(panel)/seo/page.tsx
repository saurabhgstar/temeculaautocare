import { saveSeoRow, saveSetting } from '@/app/admin/actions';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { tagsField } from '@/lib/admin-fields';
import { requireAdmin } from '@/lib/auth';
import { setting } from '@/lib/content';
import { db } from '@/lib/db';

export default async function Seo() {
  await requireAdmin();
  type Row = { id: number; title: string; path: string; tags: string; seoTitle: string; seoDescription: string; noindex: number; excerpt?: string };
  const cols = 'id, title, tags, seoTitle, seoDescription, noindex';
  const groups: { name: string; table: 'pages' | 'services' | 'posts'; rows: Row[] }[] = [
    { name: 'Pages', table: 'pages', rows: db().prepare(`SELECT ${cols}, CASE path WHEN '/' THEN '/' ELSE path || '/' END path FROM pages ORDER BY id`).all() as Row[] },
    { name: 'Services', table: 'services', rows: db().prepare(`SELECT ${cols}, '/auto-services/' || slug || '/' path FROM services ORDER BY sort, id`).all() as Row[] },
    { name: 'Blog posts', table: 'posts', rows: db().prepare(`SELECT ${cols}, excerpt, '/' || slug || '/' path FROM posts ORDER BY publishedAt DESC`).all() as Row[] },
  ];
  return (
    <>
      <div className="head"><h1>SEO</h1></div>
      <p className="lead">Set the title, description and tags that describe each page to search engines. Open a page to edit it.</p>
      {groups.map((g) => (
        <section className="panel" key={g.table}>
          <h2>{g.name}</h2>
          {g.rows.map((r) => (
            <details className="seo-row" key={r.id}>
              <summary><b>{r.title}</b><span>{r.path}</span>{!r.seoDescription && <span className="tag tag-new">no description</span>}{r.noindex === 1 && <span className="tag">hidden from search</span>}</summary>
              <FieldsForm action={saveSeoRow.bind(null, g.table, r.id)} value={{ ...r, noindex: !!r.noindex }} fields={[
                { key: 'searchPreview', label: '', type: 'searchPreview', path: r.path },
                { key: 'seoTitle', label: 'Page title for search', goal: 60, help: 'Leave empty to use the page title.' },
                { key: 'seoDescription', label: 'Search description', type: 'textarea', goal: 155 },
                tagsField,
                { key: 'noindex', label: 'Hide this page from search engines', type: 'toggle' },
              ]} />
            </details>
          ))}
        </section>
      ))}
      <h2 className="spaced">Defaults for the whole site</h2>
      <FieldsForm action={saveSetting.bind(null, 'seo')} value={setting('seo')} fields={[
        { key: 'titleSuffix', label: 'Text added after page titles', help: 'Added only when the full title stays under 65 characters.' },
        { key: 'defaultDescription', label: 'Description for pages without their own', type: 'textarea', goal: 155 },
        { key: 'ogImage', label: 'Default image for social sharing', type: 'image', help: 'Best at 1200 by 630 pixels.' },
        { key: 'hideFromSearch', label: 'Hide the whole site from search engines', type: 'toggle', help: 'Useful while the site is being prepared. Turn it off when you launch.' },
      ]} />
    </>
  );
}
