import Link from 'next/link';
import type { ReactNode } from 'react';
import { EmailLink } from './EmailLink';
import { ContactForm } from './ContactForm';
import { ScriptBlock } from './ScriptBlock';
import { Odometer } from './Odometer';
import { Photo } from './Photo';
import { Sight } from './Sight';
import { formatDate, setting, smsHref, telHref, type Post } from '@/lib/content';

export function PageHead({ title, intro, image, children }: { title: string; intro?: string; image?: string; children?: ReactNode }) {
  return (
    <div className={image ? 'page-head has-photo' : 'page-head'}>
      {image && <><div className="page-photo"><Photo src={image} eager /></div><Sight className="page-sight" /></>}
      <div className="wrap"><h1>{title}</h1>{intro && <p>{intro}</p>}{children}</div>
    </div>
  );
}

/** Posts without their own cover get a photo that matches the subject. */
const TOPICS: [RegExp, string][] = [[/brake/, 'brakes'], [/tire|strut|shock|suspension/, 'struts'], [/transmission/, 'transmission'], [/battery/, 'battery'], [/cooling|air-condition/, 'air-conditioning'], [/leak|oil/, 'leaks'], [/choose|trusted/, 'inspection'], [/body/, 'maintenance']];
const ROTATION = ['diagnostics', 'leaks', 'engine', 'battery', 'lift'];
export const coverFor = (p: Post) => p.cover || `/photos/${TOPICS.find(([re]) => re.test(p.slug))?.[1] ?? ROTATION[p.id % ROTATION.length]}.webp`;

export function PriceBoard() {
  const { checks } = setting('offers');
  const t = setting('texts');
  if (!checks.length) return null;
  return (
    <section className="board" aria-labelledby="board-h">
      <div className="wrap">
        <h2 id="board-h">{t.checksHeading}</h2>
        <ul>
          {checks.map((c, i) => (
            <li key={i} data-m="line"><Link href={c.href || '/contacts/'}><span>{c.name}{c.note && <small>{c.note}</small>}</span><b><Odometer value={c.price} /></b></Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Coupons({ limit }: { limit?: number }) {
  const { coupons } = setting('offers');
  return (
    <ul className="coupons">
      {coupons.slice(0, limit).map((c, i) => (
        <li key={i} data-m="ticket"><strong>{c.value}</strong><div><h3>{c.title}</h3><p>{c.detail}</p></div></li>
      ))}
    </ul>
  );
}

export function Reviews() {
  const r = setting('reviews');
  const t = setting('texts');
  const site = setting('site');
  if (!r.enabled) return null;
  return (
    <section className="section reviews" aria-labelledby="reviews-h">
      <div className="wrap">
        <div className="reviews-head">
          <div><h2 id="reviews-h">{r.heading}</h2><p>{r.text}</p></div>
          <div className="btn-row">
            {site.googleUrl && <a className="btn btn-line" href={site.googleUrl} rel="noopener">{t.reviewsGoogle}</a>}
            {site.yelpUrl && <a className="btn btn-line" href={site.yelpUrl} rel="noopener">{t.reviewsYelp}</a>}
            {site.facebookUrl && <a className="btn btn-line" href={site.facebookUrl} rel="noopener">{t.reviewsFacebook}</a>}
          </div>
        </div>
        {r.code.trim() && <ScriptBlock html={r.code} />}
      </div>
    </section>
  );
}

export function PostList({ posts }: { posts: Post[] }) {
  if (!posts.length) return <p>There are no posts here yet.</p>;
  return (
    <ul className="post-list">
      {posts.map((p) => (
        <li key={p.id}>
          <Link href={`/${p.slug}/`}>
            <div className="post-photo" data-m="scope"><Photo src={coverFor(p)} sizes="(max-width: 700px) 100vw, 26rem" /></div>
            <div><time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time><h3>{p.title}</h3><p>{p.excerpt}</p></div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ContactBlock({ heading, map = false, lights = true }: { heading?: string; map?: boolean; lights?: boolean }) {
  const site = setting('site');
  const t = setting('texts');
  const photo = lights && t.contactImage;
  return (
    <section className="contact" id="book" aria-labelledby="book-h">
      {photo && <div className="lights" data-m="lights"><Photo src={photo} /></div>}
      <div className={photo ? 'wrap contact-grid under-lights' : 'wrap contact-grid'}>
        <div><h2 id="book-h">{heading || t.formHeading}</h2><ContactForm phone={site.phone} t={t} /></div>
        <div className="contact-facts">
          {site.textPhone && <><h3>{t.textUs}</h3><p><a className="big-phone" href={smsHref(site.textPhone)}>{site.textPhone}</a></p></>}
          <h3>{t.callUs}</h3>
          <p><a className="big-phone" href={telHref(site.phone)}>{site.phone}</a></p>
          <h3>{t.emailUs}</h3>
          <p><EmailLink email={site.email}>{site.email}</EmailLink></p>
          <h3>{t.findUs}</h3>
          <address>{site.street}<br />{site.city}, {site.region} {site.zip}</address>
          <h3>{t.hoursHeading}</h3>
          <dl className="hours">{site.hours.map((h, i) => <div key={i}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>
          <h3>{t.areaHeading}</h3>
          <p>{site.serviceArea}</p>
        </div>
      </div>
      {map && /^https:\/\/www\.google\.com\/maps\//.test(site.mapEmbed) && (
        <div className="wrap"><iframe className="map" src={site.mapEmbed} title={`Map to ${site.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
      )}
    </section>
  );
}
