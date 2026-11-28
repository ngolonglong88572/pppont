import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { listRecipients, addRecipient, removeRecipient, findRecipient } from '@/lib/recipients';
import { shortToken } from '@/lib/tokens';

async function guard() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Неоторизиран достъп' }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const g = await guard(); if (g) return g;
  return NextResponse.json({ recipients: await listRecipients() });
}

export async function POST(req) {
  const g = await guard(); if (g) return g;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Невалидни данни' }, { status: 400 });

  const {
    firstName = '', lastName = '', city = '',
    phone = '', email = '', channel = 'email',
    product = '', template = 'failed',
  } = body;

  if (channel === 'sms' && !String(phone).trim()) {
    return NextResponse.json({ error: 'Телефонът е задължителен за SMS' }, { status: 400 });
  }
  if (channel === 'email' && !String(email).trim()) {
    return NextResponse.json({ error: 'Имейлът е задължителен' }, { status: 400 });
  }

  let token = shortToken(8);
  for (let i = 0; i < 5; i++) {
    if (!(await findRecipient(token))) break;
    token = shortToken(8);
  }

  const recipient = {
    token, firstName, lastName, city, phone, email,
    channel, product, template,
    createdAt: new Date().toISOString(),
  };
  await addRecipient(recipient);
  return NextResponse.json({ ok: true, recipient, url: '/v/' + token });
}

export async function DELETE(req) {
  const g = await guard(); if (g) return g;
  const token = new URL(req.url).searchParams.get('token');
  if (!token) return NextResponse.json({ error: 'token required' }, { status: 400 });
  return NextResponse.json({ ok: true, recipients: await removeRecipient(token) });
}
