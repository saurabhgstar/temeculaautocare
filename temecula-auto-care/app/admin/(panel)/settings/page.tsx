import { changePassword, saveSetting } from '@/app/admin/actions';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { requireAdmin } from '@/lib/auth';
import { setting } from '@/lib/content';

export default async function SettingsPage() {
  await requireAdmin();
  return (
    <>
      <div className="head"><h1>Site settings</h1></div>
      <FieldsForm action={saveSetting.bind(null, 'site')} value={setting('site')} fields={[
        { key: 'logo', label: 'Logo', type: 'image', help: 'Shown on black in the header and footer. Use light artwork on a transparent background, as SVG or PNG.' },
        { key: 'favicon', label: 'Favicon', type: 'image', help: 'The small icon in the browser tab. A square PNG, SVG or ICO, 192 by 192 pixels or larger, works best. Remove it to go back to the icon made from the logo.' },
        { key: 'textPhone', label: 'Text message number', help: 'Shown first in the header. Leave empty to hide texting.' },
        { key: 'phone', label: 'Phone number', help: 'Updates the header, footer, buttons and contact page.' },
        { key: 'email', label: 'Email address' },
        { key: 'name', label: 'Business name' },
        { key: 'street', label: 'Street address' }, { key: 'city', label: 'City' }, { key: 'region', label: 'State' }, { key: 'zip', label: 'ZIP code' },
        { key: 'hours', label: 'Opening hours', type: 'list', itemName: 'row', fields: [{ key: 'days', label: 'Days' }, { key: 'time', label: 'Hours' }] },
        { key: 'serviceArea', label: 'Service area', type: 'textarea', help: 'Separate towns with commas.' },
        { key: 'googleUrl', label: 'Google reviews link' }, { key: 'yelpUrl', label: 'Yelp link' }, { key: 'facebookUrl', label: 'Facebook link' },
        { key: 'mapEmbed', label: 'Google Maps embed code', type: 'code', rows: 3 },
      ]} />
      <h2 className="spaced">Change your password</h2>
      <FieldsForm action={changePassword} value={{}} reset button="Change password" fields={[
        { key: 'current', label: 'Current password', type: 'password' },
        { key: 'next', label: 'New password', type: 'password', help: '12 characters or more.' },
      ]} />
    </>
  );
}
