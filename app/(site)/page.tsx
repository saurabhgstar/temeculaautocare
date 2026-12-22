import Link from 'next/link';
import { ContactBlock, Coupons, PostList, PriceBoard, Reviews, ServiceTiles } from '@/components/site-parts';
import { Photo } from '@/components/Photo';
import { Stage } from '@/components/Stage';
import { getPage, getPosts, getServices, meta, setting, smsHref, telHref } from '@/lib/content';

export function generateMetadata() {
  return meta(getPage('/') ?? { title: setting('site').name }, '/');
}

export default function Home() {
  const page = getPage('/');
  const d = JSON.parse(page?.data || '{}');
  const site = setting('site');
  const services = getServices();
  const photos = (d.photos ?? []).filter((p: any) => p.image);
  const promises = d.promises ?? [];
  return (
    <>
      <Stage
        steps={d.steps ?? []}
        hero={
          <>
            <h1>{d.heroHeading || site.name}</h1>
            <p>{d.heroText}</p>
            <div className="btn-row">
              {site.textPhone ? <a className="btn btn-main" href={smsHref(site.textPhone)}>Text {site.textPhone}</a> : <a className="btn btn-main" href={telHref(site.phone)}>Call {site.phone}</a>}
              <a className="btn btn-line" href="#book">{d.heroButton || 'Book an appointment'}</a>
            </div>
          </>
        }
      />
      <PriceBoard />
      <section className="section" aria-labelledby="services-h">
        <div className="wrap">
          <div className="row-head"><div><h2 id="services-h">{d.servicesHeading}</h2><p>{d.servicesText}</p></div><Link className="btn btn-line" href="/auto-services/">See all services</Link></div>
          <ServiceTiles services={services} level="h3" />
        </div>
      </section>
      <section className="section tint" aria-labelledby="coupons-h">
        <div className="wrap">
          <div className="row-head"><h2 id="coupons-h">Current coupons</h2><Link className="btn btn-line" href="/coupon/">See every coupon</Link></div>
          <Coupons limit={4} />
        </div>
      </section>
      {photos.length > 0 && (
        <section className="section" aria-labelledby="photos-h">
          <div className="wrap"><h2 id="photos-h">{d.photosHeading || 'Our shop'}</h2>
            <ul className="photos">{photos.map((p: any, i: number) => <li key={i}><img src={p.image} alt={p.alt || ''} loading="lazy" /></li>)}</ul></div>
        </section>
      )}
      <section className="section" aria-labelledby="promise-h">
        <div className={page?.image ? 'wrap why' : 'wrap'}>
          {page?.image && <div className="why-photo"><Photo src={page.image} sizes="(max-width: 859px) 100vw, 40rem" /></div>}
          <div>
            <h2 id="promise-h">{d.promiseHeading}</h2>
            <dl className="promises">{promises.map((p: any, i: number) => <div key={i}><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl>
          </div>
        </div>
      </section>
      <Reviews />
      <section className="section" aria-labelledby="blog-h">
        <div className="wrap">
          <div className="row-head"><h2 id="blog-h">From the blog</h2><Link className="btn btn-line" href="/blog/">Read all posts</Link></div>
          <PostList posts={getPosts(3)} />
        </div>
      </section>
      {page?.content && <section className="section"><div className="wrap prose" dangerouslySetInnerHTML={{ __html: page.content }} /></section>}
      <ContactBlock />
    </>
  );
}
