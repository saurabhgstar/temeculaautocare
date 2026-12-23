import { saveSetting } from '@/app/admin/actions';
import { FieldsForm, type Field } from '@/components/admin/FieldsForm';
import { requireAdmin } from '@/lib/auth';
import { setting } from '@/lib/content';

const t = (key: string, label: string, type?: Field['type']): Field => ({ key, label, type });

export default async function SiteText() {
  await requireAdmin();
  return (
    <>
      <div className="head"><h1>Site text</h1></div>
      <p className="lead">Headings, buttons and form labels that are shared between pages. Each page's own text is under Pages, Services or Blog.</p>
      <FieldsForm action={saveSetting.bind(null, 'texts')} value={setting('texts')} fields={[
        t('textUs', 'Text button'), t('callUs', 'Call button'), t('emailUs', 'Email button'), t('bookButton', 'Booking button on service pages'),
        t('checksHeading', 'Check prices heading'), t('servicesButton', 'Button to all services'), t('otherServices', 'Other services heading'),
        t('couponsHeading', 'Coupons heading'), t('couponsButton', 'Button to all coupons'),
        t('blogHeading', 'Blog heading on the home page'), t('blogButton', 'Button to all posts'), t('moreHeading', 'Heading under each post'),
        t('reviewsGoogle', 'Google reviews button'), t('reviewsYelp', 'Yelp reviews button'), t('reviewsFacebook', 'Facebook reviews button'),
        { ...t('contactImage', 'Photo above the contact form', 'image'), help: 'Lights up as visitors scroll to it. A dark photo with bright lights works best.' },
        t('formHeading', 'Form heading'), t('contactHeading', 'Form heading on the contact page'), t('couponFormHeading', 'Form heading on the coupon page'),
        t('formName', 'Form label: name'), t('formEmail', 'Form label: email'), t('formPhone', 'Form label: phone'), t('formVehicle', 'Form label: vehicle'), t('formMessage', 'Form label: message'), t('formButton', 'Form button'),
        t('doneHeading', 'Heading after sending'), t('doneText', 'Text after sending', 'textarea'),
        t('findUs', 'Address heading'), t('hoursHeading', 'Opening hours heading'), t('areaHeading', 'Service area heading'),
        t('footerPages', 'Footer menu heading'), t('footerReviews', 'Footer reviews heading'), t('footerLine', 'Last line of the footer'),
        t('missingHeading', 'Page not found: heading'), t('missingText', 'Page not found: text', 'textarea'),
      ]} />
    </>
  );
}
