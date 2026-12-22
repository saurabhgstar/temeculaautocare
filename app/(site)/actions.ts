'use server';
import { after } from 'next/server';
import { clientIp, limited } from '@/lib/auth';
import { setting } from '@/lib/content';
import { db } from '@/lib/db';
import { emailInquiry } from '@/lib/mail';

type Values = { name: string; email: string; phone: string; vehicle: string; message: string };
type State = { ok?: boolean; error?: string; values?: Values } | null;

export async function sendInquiry(_: State, form: FormData): Promise<State> {
  const get = (k: string, max: number) => String(form.get(k) ?? '').trim().slice(0, max);
  const values = { name: get('name', 100), email: get('email', 200), phone: get('phone', 40), vehicle: get('vehicle', 120), message: get('message', 4000) };
  // Bots fill the hidden field. Tell them it worked and store nothing.
  if (get('website', 10)) return { ok: true };
  if (!values.name || !values.message) return { error: 'Add your name and a message, then send again.', values };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return { error: 'Check the email address. It should look like name@example.com.', values };
  if (limited(`inquiry:${await clientIp()}`, 5, 10 * 60e3))
    return { error: `You have sent several messages already. Please call us at ${setting('site').phone}.`, values };
  const { lastInsertRowid } = db().prepare('INSERT INTO inquiries (name, email, phone, vehicle, message, createdAt) VALUES (@name, @email, @phone, @vehicle, @message, @createdAt)')
    .run({ ...values, createdAt: new Date().toISOString() });
  // The message is saved first, so a mail problem can never lose it. The visitor does not wait for the email.
  after(() => emailInquiry(Number(lastInsertRowid)));
  return { ok: true };
}
