import { saveSetting } from '@/app/admin/actions';
import { FieldsForm, type Field } from '@/components/admin/FieldsForm';
import { requireAdmin } from '@/lib/auth';
import { setting } from '@/lib/content';

const item: Field[] = [{ key: 'label', label: 'Label' }, { key: 'href', label: 'Link' }];

export default async function Menus() {
  await requireAdmin();
  return (
    <>
      <div className="head"><h1>Menus</h1></div>
      <FieldsForm action={saveSetting.bind(null, 'menus')} value={setting('menus')} fields={[
        { key: 'header', label: 'Main menu', type: 'list', itemName: 'menu item', help: 'Use a page address like /coupon/ or a full https:// link. Five items or fewer fit best.', fields: item },
        { key: 'footer', label: 'Footer menu', type: 'list', itemName: 'menu item', fields: item },
      ]} />
    </>
  );
}
