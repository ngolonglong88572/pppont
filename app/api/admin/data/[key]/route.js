import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getData, setData, resetData, KEYS } from '@/lib/store';

async function guard(params) {
  if (!(await isAdmin())) return { error: NextResponse.json({ error: 'Неоторизиран достъп' }, { status: 401 }) };
  const { key } = await params;
  if (!KEYS.includes(key)) return { error: NextResponse.json({ error: 'Непознат ресурс' }, { status: 404 }) };
  return { key };
}

export async function GET(_req, { params }) {
  const g = await guard(params);
  if (g.error) return g.error;
  return NextResponse.json(await getData(g.key));
}

export async function PUT(req, { params }) {
  const g = await guard(params);
  if (g.error) return g.error;
  const value = await req.json().catch(() => undefined);
  if (value === undefined || value === null || typeof value !== 'object') return NextResponse.json({ error: 'Невалидни данни' }, { status: 400 });
  await setData(g.key, value);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req, { params }) {
  const g = await guard(params);
  if (g.error) return g.error;
  await resetData(g.key);
  return NextResponse.json({ ok: true, value: await getData(g.key) });
}
