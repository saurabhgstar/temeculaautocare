import { saveSetting } from '@/app/admin/actions';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { requireAdmin } from '@/lib/auth';
import { setting } from '@/lib/content';

export default async function ReviewsAdmin() {
  await requireAdmin();
  return (
    <>
      <div className="head"><h1>Google Reviews</h1><a className="abtn" href="/#reviews-h" target="_blank" rel="noopener">View section</a></div>
      <p className="lead">Paste the embed code from your reviews widget provider. It appears in the reviews section on the home page.</p>
      <FieldsForm action={saveSetting.bind(null, 'reviews')} value={setting('reviews')} fields={[
        { key: 'enabled', label: 'Show the reviews section', type: 'toggle' },
        { key: 'heading', label: 'Heading' },
        { key: 'text', label: 'Text', type: 'textarea' },
        { key: 'code', label: 'Reviews widget code', type: 'code', rows: 10, help: 'Paste it exactly as provided, including the script tags. Only use code from a provider you trust, because it runs on your site.' },
      ]} />
    </>
  );
}
