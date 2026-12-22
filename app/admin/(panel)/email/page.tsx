import { saveSetting } from '@/app/admin/actions';
import { TestEmailButton } from '@/components/admin/bits';
import { FieldsForm } from '@/components/admin/FieldsForm';
import { requireAdmin } from '@/lib/auth';
import { setting } from '@/lib/content';

export default async function EmailSettings() {
  await requireAdmin();
  const e = setting('email');
  // The saved password never leaves the server.
  const value = { ...e, password: '' };
  const envPassword = !!process.env.SMTP_PASSWORD;
  return (
    <>
      <div className="head"><h1>Email alerts</h1></div>
      <p className="lead">Sends each contact form message to your inbox. Messages are also always saved under Inquiries.</p>
      <section className="panel">
        <h2>Setting up Gmail</h2>
        <ol className="steps">
          <li>In your Google Account, open Security and turn on 2-Step Verification.</li>
          <li>Search your Google Account for “App passwords” and create one named Website.</li>
          <li>Enter your Gmail address and that 16-letter app password below. Save, then send a test.</li>
        </ol>
      </section>
      <FieldsForm action={saveSetting.bind(null, 'email')} value={value} fields={[
        { key: 'enabled', label: 'Email me new inquiries', type: 'toggle' },
        { key: 'to', label: 'Send to', help: 'Leave empty to use the email address in Site settings. Separate several addresses with commas.' },
        { key: 'user', label: 'Email account that sends the message', help: 'For example, your Gmail address.' },
        ...(envPassword ? [] : [{ key: 'password', label: 'App password', type: 'password' as const, help: e.password ? 'A password is saved. Leave empty to keep it.' : 'For Gmail, an app password. Your normal password will not work.' }]),
        { key: 'host', label: 'Mail server' },
        { key: 'port', label: 'Port', help: '465 or 587.' },
      ]} />
      <TestEmailButton />
    </>
  );
}
