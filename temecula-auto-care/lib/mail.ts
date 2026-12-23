import nodemailer from 'nodemailer';
import { SITE_URL, setting, type Inquiry } from './content';
import { db } from './db';

/** SMTP_PASSWORD in the server settings wins over the password saved in the dashboard. */
export const smtpPassword = () => process.env.SMTP_PASSWORD || setting('email').password;

async function send(message: { subject: string; text: string; replyTo?: string }) {
  const e = setting('email');
  const site = setting('site');
  const port = Number(e.port) || 465;
  const local = /^(localhost|127\.0\.0\.1)$/.test(e.host);
  const transport = nodemailer.createTransport({
    host: e.host, port, secure: port === 465, requireTLS: port !== 465 && !local,
    auth: e.user ? { user: e.user, pass: smtpPassword() } : undefined,
    connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 20000,
  });
  await transport.sendMail({ from: { name: `${site.name} website`, address: e.user || site.email }, to: e.to || site.email, ...message });
}

/** Turns mail server errors into something a shop owner can act on. */
export function explain(error: unknown) {
  const e = error as { code?: string; responseCode?: number; message?: string };
  if (e.code === 'EAUTH' || e.responseCode === 535) return 'The mail server refused the username or password. For Gmail, use an app password, not your normal password.';
  if (['ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EDNS', 'ENOTFOUND', 'ECONNREFUSED'].includes(e.code ?? '')) return 'Could not reach the mail server. Check the server name and port. Some hosts block outgoing email.';
  return `The mail server refused the message: ${String(e.message ?? 'unknown reason').slice(0, 200)}`;
}

export const sendTest = () =>
  send({ subject: 'Test from your website', text: 'Email from your website works. New contact form messages will arrive at this address.' });

/** Emails one inquiry and records the outcome, so a failed email is visible in the dashboard. */
export async function emailInquiry(id: number) {
  if (!setting('email').enabled) return;
  const i = db().prepare('SELECT * FROM inquiries WHERE id = ?').get(id) as Inquiry | undefined;
  if (!i) return;
  let result = 'sent';
  try {
    await send({
      replyTo: i.email,
      subject: `New inquiry from ${i.name}${i.vehicle ? `, ${i.vehicle}` : ''}`.replace(/[\r\n]+/g, ' '),
      text: [`Name: ${i.name}`, `Email: ${i.email}`, i.phone ? `Phone: ${i.phone}` : null, i.vehicle ? `Vehicle: ${i.vehicle}` : null, '', i.message, '',
        'Reply to this email to answer the customer.', `Open in the dashboard: ${SITE_URL}/admin/inquiries/${i.id}/`].filter((l) => l !== null).join('\n'),
    });
  } catch (error) {
    result = `failed: ${explain(error)}`;
    console.error('Inquiry email failed:', (error as Error).message);
  }
  db().prepare('UPDATE inquiries SET emailed = ? WHERE id = ?').run(result, id);
}
