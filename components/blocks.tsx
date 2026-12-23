// Extra sections that can be added to any page in the dashboard.
import Link from 'next/link';
import { Photo } from './Photo';
import { safeHref } from '@/lib/content';

export type Block = {
  type?: string; heading?: string; html?: string; image?: string; alt?: string; button?: string; href?: string;
  questions?: { q?: string; a?: string }[]; photos?: { image?: string; alt?: string }[];
};

const Button = ({ b, className = 'btn btn-main' }: { b: Block; className?: string }) => {
  const href = safeHref(b.href ?? '');
  return b.button && href ? <Link className={className} href={href}>{b.button}</Link> : null;
};

export function Blocks({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((b, i) => <BlockView key={i} b={b} id={`x${i}`} />)}</>;
}

function BlockView({ b, id }: { b: Block; id: string }) {
  const heading = b.heading && <h2 id={id}>{b.heading}</h2>;
  const label = b.heading ? { 'aria-labelledby': id } : {};
  const html = b.html && <div className="prose" dangerouslySetInnerHTML={{ __html: b.html }} />;
  if (b.type === 'photo')
    return <section className="section" {...label}><div className="wrap why">{b.image && <div className="why-photo" data-m="scope"><Photo src={b.image} alt={b.alt} sizes="(max-width: 859px) 100vw, 40rem" /></div>}<div>{heading}{html}<Button b={b} /></div></div></section>;
  if (b.type === 'faq')
    return (
      <section className="section" {...label}><div className="wrap faq">
        <div>{heading}{html}</div>
        <div>{(b.questions ?? []).filter((x) => x.q).map((x, i) => <details key={i}><summary>{x.q}</summary><p>{x.a}</p></details>)}</div>
      </div></section>
    );
  if (b.type === 'cta') return <section className="section callout" {...label}><div className="wrap"><div>{heading}{html}</div><Button b={b} className="btn btn-white" /></div></section>;
  if (b.type === 'photos')
    return <section className="section" {...label}><div className="wrap">{heading}{html}<ShopPhotos photos={b.photos ?? []} /></div></section>;
  return <section className="section" {...label}><div className="wrap">{heading}{html}<Button b={b} /></div></section>;
}

export function ShopPhotos({ photos }: { photos: { image?: string; alt?: string }[] }) {
  return <ul className="photos">{photos.filter((p) => p.image).map((p, i) => <li key={i} data-m="scope"><Photo src={p.image!} alt={p.alt} sizes="(max-width: 700px) 100vw, 40rem" /></li>)}</ul>;
}
