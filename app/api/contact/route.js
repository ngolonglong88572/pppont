import { NextResponse } from 'next/server';
import { getData, setData } from '@/lib/store';

const TYPES = ['contact', 'complaint', 'grievance', 'feedback', 'courier', 'business', 'career', 'fraud'];
const FIELDS = ['name', 'phone', 'email', 'shipment', 'message', 'city', 'address', 'date', 'pieces', 'company', 'eik', 'volume', 'platform', 'position', 'channel', 'sourceContact'];

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Невалидни данни' }, { status: 400 }); }
  const msg = { id: `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, type: TYPES.includes(body.type) ? body.type : 'contact', createdAt: new Date().toISOString(), read: false };
  for (const f of FIELDS) if (body[f]) msg[f] = String(body[f]).slice(0, f === 'message' ? 4000 : 200).trim();
  if (!msg.name || !msg.email || !msg.message) return NextResponse.json({ error: 'Моля, попълнете задължителните полета.' }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(msg.email)) return NextResponse.json({ error: 'Невалиден имейл адрес.' }, { status: 400 });
  const messages = await getData('messages');
  await setData('messages', [msg, ...messages].slice(0, 1000));
  return NextResponse.json({ ok: true });
}
