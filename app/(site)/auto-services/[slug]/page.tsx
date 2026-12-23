import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContactBlock, PageHead } from '@/components/site-parts';
import { ScenePanel } from '@/components/Stage';
import { SITE_URL, getService, getServices, jsonLd, meta, setting } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const s = getService((await params).slug);
  return s ? meta(s, `/auto-services/${s.slug}`) : {};
}

export default async function ServicePage({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const t = setting('texts');
  const others = getServices().filter((o) => o.id !== s.id);
  return (
    <>
      <PageHead title={s.title} intro={s.summary} image={s.image}><a className="btn btn-main" href="#book">{t.bookButton}</a></PageHead>
      {s.scene && <ScenePanel name={s.scene} />}
      <section className="section"><div className="wrap article-grid">
        <div className="prose" dangerouslySetInnerHTML={{ __html: s.content }} />
        <nav aria-label={t.otherServices}><h2>{t.otherServices}</h2><ul>{others.map((o) => <li key={o.id}><Link href={`/auto-services/${o.slug}/`}>{o.title}</Link></li>)}</ul></nav>
      </div></section>
      <ContactBlock />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        '@context': 'https://schema.org', '@type': 'Service', name: s.title, description: s.seoDescription || s.summary,
        url: `${SITE_URL}/auto-services/${s.slug}/`, provider: { '@id': `${SITE_URL}/#business` },
      })} />
    </>
  );
}
