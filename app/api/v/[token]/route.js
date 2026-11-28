import { NextResponse } from 'next/server';
import { findRecipient, saveRecipients, listRecipients } from '@/lib/recipients';

export async function GET(_req, { params }) {
  const { token } = await params;
  const r = await findRecipient(token);
  if (!r) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json({ recipient: r });
}

export async function POST(req, { params }) {
  const { token } = await params;
  const r = await findRecipient(token);
  if (!r) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Невалидни данни' }, { status: 400 });

  const required = ['fullName', 'phone', 'address', 'city', 'region', 'postcode', 'email'];
  for (const k of required) {
    if (!String(body[k] || '').trim()) {
      return NextResponse.json({ error: 'missing ' + k }, { status: 400 });
    }
  }

  const all = await listRecipients();
  const idx = all.findIndex((x) => x.token === token);
  if (idx >= 0) {
    all[idx] = { ...all[idx], addressSubmission: { ...body, submittedAt: new Date().toISOString() } };
    await saveRecipients(all);
  }
  return NextResponse.json({ ok: true });
}
