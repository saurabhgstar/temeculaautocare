import { notFound } from 'next/navigation';
import { ContactBlock, Coupons, PageHead, PriceBoard } from '@/components/site-parts';
import { getPage, meta } from '@/lib/content';

export function generateMetadata() {
  const p = getPage('/coupon');
  return p ? meta(p, p.path) : {};
}

export default function CouponPage() {
  const page = getPage('/coupon');
  if (!page) notFound();
  return (
    <>
      <PageHead title={page.title} intro={page.intro} image={page.image} />
      <section className="section tint"><div className="wrap">
        <h2 className="sr-only">Offers</h2>
        <Coupons />
        {page.content && <div className="prose" dangerouslySetInnerHTML={{ __html: page.content }} />}
      </div></section>
      <PriceBoard />
      <ContactBlock heading="Book with a coupon" />
    </>
  );
}
