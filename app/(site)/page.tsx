import { Fragment, type ReactNode } from 'react';
import Link from 'next/link';
import { Blocks, ShopPhotos, type Block } from '@/components/blocks';
import { Odometer } from '@/components/Odometer';
import { Photo } from '@/components/Photo';
import { Scope } from '@/components/Scope';
import { ServiceExplorer } from '@/components/ServiceExplorer';
import { ContactBlock, Coupons, PostList, PriceBoard, Reviews } from '@/components/site-parts';
import { Stage } from '@/components/Stage';
import { getPage, getPosts, serviceList, homeContent, meta, setting, smsHref, telHref } from '@/lib/content';

export function generateMetadata() {
  return meta(getPage('/') ?? { title: setting('site').name }, '/');
}

export default function Home() {
  const page = getPage('/');
  const d = homeContent(page?.data ?? '');
  const site = setting('site');
  const t = setting('texts');
  const posts = getPosts(3);
  const hasPhotos = d.photos.some((p) => p.image);

  const sections: Record<string, ReactNode> = {
    checks: <PriceBoard />,
    services: (
      <section className="section" aria-labelledby="services-h">
        <div className="wrap">
          <div className="row-head"><div><h2 id="services-h">{d.servicesHeading}</h2><p>{d.servicesText}</p></div><Link className="btn btn-line" href="/auto-services/">{t.servicesButton}</Link></div>
          <ServiceExplorer services={serviceList()} level="h3" />
        </div>
      </section>
    ),
    steps: d.steps.length > 0 && <Stage heading={d.stepsHeading} steps={d.steps} />,
    warranty: d.warrantyMiles && (
      <section className="warranty" aria-label="Warranty">
        <div className="wrap"><p className="warranty-number"><Odometer value={d.warrantyMiles} /> <span>{d.warrantyUnit}</span></p><p className="warranty-text">{d.warrantyHeading}</p></div>
      </section>
    ),
    coupons: (
      <section className="section" aria-labelledby="coupons-h">
        <div className="wrap">
          <div className="row-head"><h2 id="coupons-h">{t.couponsHeading}</h2><Link className="btn btn-line" href="/coupon/">{t.couponsButton}</Link></div>
          <Coupons limit={4} />
        </div>
      </section>
    ),
    reasons: (
      <section className="reasons" aria-labelledby="promise-h">
        {page?.image && <div className="reasons-photo"><Photo src={page.image} sizes="100vw" /></div>}
        <div className="wrap">
          <h2 id="promise-h">{d.promiseHeading}</h2>
          <dl>{d.promises.map((p, i) => <div key={i} data-m="line"><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl>
        </div>
      </section>
    ),
    photos: hasPhotos && <section className="section" aria-labelledby="photos-h"><div className="wrap"><h2 id="photos-h">{d.photosHeading}</h2><ShopPhotos photos={d.photos} /></div></section>,
    extra: <><Blocks blocks={d.blocks as Block[]} />{page?.content && <section className="section"><div className="wrap prose" dangerouslySetInnerHTML={{ __html: page.content }} /></section>}</>,
    reviews: <Reviews />,
    blog: posts.length > 0 && (
      <section className="section" aria-labelledby="blog-h">
        <div className="wrap">
          <div className="row-head"><h2 id="blog-h">{t.blogHeading}</h2><Link className="btn btn-line" href="/blog/">{t.blogButton}</Link></div>
          <PostList posts={posts} />
        </div>
      </section>
    ),
  };

  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        {d.heroImage && <Scope image={d.heroImage} alt={d.heroAlt} spots={d.spots} />}
        <div className="wrap hero-text">
          <div>
            <h1 id="hero-h">{d.heroHeading || site.name}</h1>
            <p>{d.heroText}</p>
            <div className="btn-row">
              {site.textPhone ? <a className="btn btn-main" href={smsHref(site.textPhone)}>Text {site.textPhone}</a> : <a className="btn btn-main" href={telHref(site.phone)}>Call {site.phone}</a>}
              <a className="btn btn-ghost" href="#book">{d.heroButton || t.bookButton}</a>
            </div>
          </div>
        </div>
      </section>
      {d.order.filter((o) => o.show !== false).map((o) => <Fragment key={o.id}>{sections[o.id]}</Fragment>)}
      <ContactBlock />
    </>
  );
}
