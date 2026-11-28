import 'server-only';
import crypto from 'crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'ppont_admin';

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function sign(value) {
  return crypto
    .createHmac('sha256', (process.env.ADMIN_SECRET || 'ppont-admin-session') + ':' + process.env.ADMIN_PASSWORD)
    .update(value)
    .digest('hex');
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function checkPassword(password) {
  if (!adminConfigured()) return false;
  return safeEqual(sign(String(password || '')), sign(process.env.ADMIN_PASSWORD));
}

// Сесията се анулира автоматично при смяна на ADMIN_PASSWORD
export function sessionToken() {
  return sign('session-v1');
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const store = await cookies();
  const value = store.get(COOKIE)?.value;
  return Boolean(value) && safeEqual(value, sessionToken());
}
