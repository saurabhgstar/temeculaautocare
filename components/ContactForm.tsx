'use client';
import { useActionState } from 'react';
import { sendInquiry } from '@/app/(site)/actions';

export function ContactForm({ phone }: { phone: string }) {
  const [state, action, busy] = useActionState(sendInquiry, null);
  if (state?.ok)
    return <div className="form-done" role="status"><h3>Message sent</h3><p>We have your message and will get back to you during opening hours. If it is urgent, call {phone}.</p></div>;
  const v = state?.values;
  return (
    <form action={action} className="form">
      <label>Name<input name="name" required maxLength={100} autoComplete="name" defaultValue={v?.name} /></label>
      <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={v?.email} /></label>
      <label>Phone (optional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" defaultValue={v?.phone} /></label>
      <label>Year, make and model (optional)<input name="vehicle" maxLength={120} defaultValue={v?.vehicle} /></label>
      <label className="wide">What does the car need?<textarea name="message" required rows={5} maxLength={4000} defaultValue={v?.message} /></label>
      <label className="trap" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {state?.error && <p className="form-error wide" role="alert">{state.error}</p>}
      <button className="btn btn-main" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
