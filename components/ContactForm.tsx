'use client';
import { useActionState } from 'react';
import { sendInquiry } from '@/app/(site)/actions';

export function ContactForm({ phone, t }: { phone: string; t: Record<string, string> }) {
  const [state, action, busy] = useActionState(sendInquiry, null);
  if (state?.ok)
    return <div className="form-done" role="status"><h3>{t.doneHeading}</h3><p>{t.doneText} <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a></p></div>;
  const v = state?.values;
  return (
    <form action={action} className="form">
      <label>{t.formName}<input name="name" required maxLength={100} autoComplete="name" defaultValue={v?.name} /></label>
      <label>{t.formEmail}<input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={v?.email} /></label>
      <label>{t.formPhone}<input name="phone" type="tel" maxLength={40} autoComplete="tel" defaultValue={v?.phone} /></label>
      <label>{t.formVehicle}<input name="vehicle" maxLength={120} defaultValue={v?.vehicle} /></label>
      <label className="wide">{t.formMessage}<textarea name="message" required rows={5} maxLength={4000} defaultValue={v?.message} /></label>
      <label className="trap" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {state?.error && <p className="form-error wide" role="alert">{state.error}</p>}
      <button className="btn btn-main" disabled={busy}>{busy ? 'Sending…' : t.formButton}</button>
    </form>
  );
}
