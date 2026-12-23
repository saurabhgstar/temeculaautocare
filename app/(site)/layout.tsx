import '@fontsource-variable/saira/wdth.css';
import '@fontsource-variable/instrument-sans';
import './site.css';
import type { Metadata, Viewport } from 'next';
import { icons } from '@/lib/icons';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Mail, MessageSquareText, Phone } from 'lucide-react';
import { EmailLink } from '@/components/EmailLink';
import { Motion } from '@/components/Motion';
import { MobileMenu } from '@/components/MobileMenu';
import { HeadCode } from '@/lib/head-code';
import { SITE_URL, jsonLd, setting, smsHref, telHref } from '@/lib/content';

export const dynamic = 'force-dynamic';
export const generateMetadata = (): Metadata => ({ metadataBase: new URL(SITE_URL), icons: icons() });
export const viewport: Viewport = { themeColor: '#0d0d0d' };

export default function SiteLayout({ children }: { children: ReactNode }) {
  const site = setting('site');
  const menus = setting('menus');
  const code = setting('code');
  const t = setting('texts');
  const day: Record<string, string[]> = { 'Monday to Thursday': ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], Friday: ['Friday'] };
  const to24 = (t: string) => {
    const m = t.trim().match(/^(\d+)(?::(\d+))?\s*(am|pm)$/i);
    return m ? `${String((+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0)).padStart(2, '0')}:${m[2] || '00'}` : '';
  };
  const business = {
    '@context': 'https://schema.org', '@type': 'AutoRepair', '@id': `${SITE_URL}/#business`,
    name: site.name, url: SITE_URL, telephone: site.phone, email: site.email, image: `${SITE_URL}/share.jpg`,
    address: { '@type': 'PostalAddress', streetAddress: site.street, addressLocality: site.city, addressRegion: site.region, postalCode: site.zip, addressCountry: 'US' },
    areaServed: site.serviceArea.split(',').map((s) => s.trim()).filter(Boolean),
    sameAs: [site.yelpUrl, site.facebookUrl].filter(Boolean),
    openingHoursSpecification: site.hours.flatMap((h) => {
      const [opens, closes] = h.time.split(/[–-]/).map(to24);
      return day[h.days] && opens && closes ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: day[h.days], opens, closes }] : [];
    }),
  };
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} /><HeadCode html={code.head} /></head>
      <body>
        {code.body && <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code.body }} />}
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header">
          <div className="wrap">
            <Link href="/" className="brand" aria-label={`${site.name}, home`}><img src={site.logo} alt="" width={88} height={88} /><span>{site.name}</span></Link>
            <nav className="desktop-nav" aria-label="Main">
              {menus.header.map((m, i) => <Link key={i} href={m.href}>{m.label}</Link>)}
            </nav>
            <MobileMenu items={menus.header} />
          </div>
          <div className="reach">
            <ul className="wrap" aria-label="Ways to reach us">
              {site.textPhone && <li><a className="reach-main" href={smsHref(site.textPhone)}><MessageSquareText size={20} aria-hidden /><b>{t.textUs}</b> <span>{site.textPhone}</span></a></li>}
              <li><a href={telHref(site.phone)}><Phone size={19} aria-hidden /><b>{t.callUs}</b> <span>{site.phone}</span></a></li>
              <li><EmailLink email={site.email}><Mail size={19} aria-hidden /><b>{t.emailUs}</b> <span>{site.email}</span></EmailLink></li>
            </ul>
          </div>
        </header>
        <main id="main">{children}</main>
        <Motion />
        <footer className="site-footer">
          <div className="wrap footer-grid">
            <div>
              <img className="footer-logo" src={site.logo} alt={site.name} width={150} height={150} />
              <address>
                {site.street}<br />{site.city}, {site.region} {site.zip}<br />
                {site.textPhone && <><a href={smsHref(site.textPhone)}>Text {site.textPhone}</a><br /></>}
                <a href={telHref(site.phone)}>Call {site.phone}</a><br />
                <EmailLink email={site.email}>{site.email}</EmailLink>
              </address>
            </div>
            <nav aria-label="Footer">
              <h2>{t.footerPages}</h2>
              <ul>{menus.footer.map((m, i) => <li key={i}><Link href={m.href}>{m.label}</Link></li>)}</ul>
            </nav>
            <div>
              <h2>{t.hoursHeading}</h2>
              <dl className="hours">{site.hours.map((h, i) => <div key={i}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>
            </div>
            <div>
              <h2>{t.footerReviews}</h2>
              <ul>
                {site.googleUrl && <li><a href={site.googleUrl} rel="noopener">Google</a></li>}
                {site.yelpUrl && <li><a href={site.yelpUrl} rel="noopener">Yelp</a></li>}
                {site.facebookUrl && <li><a href={site.facebookUrl} rel="noopener">Facebook</a></li>}
              </ul>
            </div>
          </div>
          <p className="wrap legal">© {new Date().getFullYear()} {site.name}. {t.footerLine}</p>
        </footer>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(business)} />
        {code.footer && <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code.footer }} />}
      </body>
    </html>
  );
}
