import { saveSetting } from '@/app/admin/actions';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { requireAdmin } from '@/lib/auth';
import { setting } from '@/lib/content';

export default async function Offers() {
  await requireAdmin();
  return (
    <>
      <div className="head"><h1>Prices and coupons</h1></div>
      <FieldsForm action={saveSetting.bind(null, 'offers')} value={setting('offers')} fields={[
        { key: 'checks', label: 'Check and inspection prices', type: 'list', itemName: 'price', fields: [{ key: 'name', label: 'Name' }, { key: 'price', label: 'Price' }, { key: 'note', label: 'Condition (optional)' }, { key: 'href', label: 'Link' }] },
        { key: 'coupons', label: 'Coupons', type: 'list', itemName: 'coupon', help: 'The first four also appear on the home page.', fields: [{ key: 'value', label: 'Value' }, { key: 'title', label: 'What it is for' }, { key: 'detail', label: 'Conditions', type: 'textarea', rows: 2 }] },
      ]} />
    </>
  );
}
