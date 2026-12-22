import { notFound } from 'next/navigation';
import { ContactBlock, PageHead, PriceBoard, ServiceTiles } from '@/components/site-parts';
import { getPage, getServices, meta } from '@/lib/content';

export function generateMetadata() {
  const p = getPage('/auto-services');
  return p ? meta(p, p.path) : {};
}

export default function Services() {
  const page = getPage('/auto-services');
  if (!page) notFound();
  return (
    <>
      <PageHead title={page.title} intro={page.intro} image={page.image} />
      <section className="section"><div className="wrap">
        <ServiceTiles services={getServices()} level="h2" />
        {page.content && <div className="prose" dangerouslySetInnerHTML={{ __html: page.content }} />}
      </div></section>
      <PriceBoard />
      <ContactBlock />
    </>
  );
}
