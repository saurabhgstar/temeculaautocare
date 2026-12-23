import type { ReactNode } from 'react';
import { logout } from '../actions';
import { AdminNav } from '@/components/admin/bits';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  const { n } = db().prepare("SELECT count(*) n FROM inquiries WHERE status = 'new'").get() as { n: number };
  return (
    <div className="shell">
      <aside>
        <a className="aside-logo" href="/"><img src="/logo-emblem.svg" alt="" /><b>Temecula Accurate Auto Care</b></a>
        <AdminNav unread={n} />
        <div className="aside-foot">
          <a href="/">View the website</a>
          <form action={logout}><button>Sign out</button></form>
          <small>{user.email}</small>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
