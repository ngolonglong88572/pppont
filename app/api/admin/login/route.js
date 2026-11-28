import { NextResponse } from 'next/server';
import { adminConfigured, checkPassword, sessionToken, COOKIE } from '@/lib/auth';

export async function POST(req) {
  if (!adminConfigured()) return NextResponse.json({ error: 'ADMIN_PASSWORD не е зададена в променливите на средата.' }, { status: 503 });
  const { password } = await req.json().catch(() => ({}));
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'Грешна парола.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, sessionToken(), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 12 });
  return res;
}
