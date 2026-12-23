import { notFound } from 'next/navigation';
import { Blocks } from '@/components/blocks';
import { ServiceExplorer } from '@/components/ServiceExplorer';
import { ContactBlock, PageHead, PriceBoard } from '@/components/site-parts';
import { getPage, serviceList, meta } from '@/lib/content';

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
        <ServiceExplorer services={serviceList()} level="h2" />
        {page.content && <div className="prose" dangerouslySetInnerHTML={{ __html: page.content }} />}
      </div></section>
      <PriceBoard />
      <Blocks blocks={JSON.parse(page.data).blocks ?? []} />
      <ContactBlock />
    </>
  );
}
