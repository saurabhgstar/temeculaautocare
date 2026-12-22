import Link from 'next/link';
import { PageHead } from '@/components/site-parts';

export default function NotFound() {
  return (
    <PageHead title="We could not find that page" intro="The address may have changed. Try one of these instead.">
      <div className="btn-row"><Link className="btn btn-main" href="/">Go to the home page</Link><Link className="btn btn-ghost" href="/auto-services/">See our services</Link></div>
    </PageHead>
  );
}
