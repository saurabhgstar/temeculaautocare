'use client';
import { useState, type ReactNode } from 'react';

/**
 * An email link does nothing on a device with no mail app set up, which looks like a broken link.
 * So a click also copies the address and says so.
 */
export function EmailLink({ email, className, children }: { email: string; className?: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <a className={className} href={`mailto:${email}`} onClick={() => {
      navigator.clipboard?.writeText(email).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 4000);
      }).catch(() => { /* copying is a bonus; the link still opens the mail app */ });
    }}>
      {children}
      <span className="copied" role="status">{copied ? 'Email address copied' : ''}</span>
    </a>
  );
}
