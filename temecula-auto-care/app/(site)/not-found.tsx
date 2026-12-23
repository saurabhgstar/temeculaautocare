import Link from 'next/link';
import { PageHead } from '@/components/site-parts';
import { setting } from '@/lib/content';

export default function NotFound() {
  const t = setting('texts');
  return (
    <PageHead title={t.missingHeading} intro={t.missingText} image="/photos/headlights.webp">
      <div className="btn-row"><Link className="btn btn-main" href="/">Go to the home page</Link><Link className="btn btn-ghost" href="/auto-services/">{t.servicesButton}</Link></div>
    </PageHead>
  );
}
