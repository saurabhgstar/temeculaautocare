import { notFound } from 'next/navigation';
import { ContactBlock, PageHead } from '@/components/site-parts';
import { Blocks } from '@/components/blocks';
import { getPage, meta, setting } from '@/lib/content';

export function generateMetadata() {
  const p = getPage('/contacts');
  return p ? meta(p, p.path) : {};
}

export default function Contacts() {
  const page = getPage('/contacts');
  if (!page) notFound();
  return (
    <>
      <PageHead title={page.title} intro={page.intro} image={page.image} />
      {page.content && <section className="section"><div className="wrap prose" dangerouslySetInnerHTML={{ __html: page.content }} /></section>}
      <ContactBlock heading={setting('texts').contactHeading} map lights={false} />
      <Blocks blocks={JSON.parse(page.data).blocks ?? []} />
    </>
  );
}
