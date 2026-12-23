import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  if (!(await currentUser())) return new Response('Sign in first', { status: 401 });
  const cols = ['createdAt', 'status', 'name', 'email', 'phone', 'vehicle', 'message', 'notes'];
  const rows = db().prepare('SELECT * FROM inquiries ORDER BY id DESC').all() as Record<string, string>[];
  // A leading = + - or @ would run as a formula in Excel, so it is quoted.
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(String(r[c] ?? ''))).join(','))].join('\r\n');
  return new Response(`\uFEFF${csv}`, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="inquiries.csv"', 'Cache-Control': 'no-store' } });
}
