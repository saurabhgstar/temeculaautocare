import { saveSetting } from '@/app/admin/actions';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { requireAdmin } from '@/lib/auth';
import { setting } from '@/lib/content';

export default async function Code() {
  await requireAdmin();
  return (
    <>
      <div className="head"><h1>Custom code</h1></div>
      <p className="lead">This code runs on every public page, never in the dashboard. Only paste code from a source you trust.</p>
      <FieldsForm action={saveSetting.bind(null, 'code')} value={setting('code')} fields={[
        { key: 'head', label: 'Header code', type: 'code', rows: 9, help: 'Goes inside <head>. For analytics, Tag Manager, and site verification tags. Accepts script, meta, link, style and noscript tags.' },
        { key: 'body', label: 'Body code', type: 'code', rows: 7, help: 'Goes right after <body> opens. For example, the second part of Google Tag Manager.' },
        { key: 'footer', label: 'Footer code', type: 'code', rows: 7, help: 'Goes just before </body> closes. For chat widgets and similar.' },
      ]} />
    </>
  );
}
