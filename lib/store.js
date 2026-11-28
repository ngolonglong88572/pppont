import 'server-only';
import { seed } from './seed';

const DB_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const DB_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const hasDb = Boolean(DB_URL && DB_TOKEN);

export const KEYS = ['settings', 'shipments', 'offices', 'pricing', 'news', 'messages', 'notifications', 'recipients'];

const mem = globalThis.__ppontMem || (globalThis.__ppontMem = {});
const clone = (v) => JSON.parse(JSON.stringify(v));

async function redis(command) {
  const res = await fetch(DB_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${DB_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error);
  return json.result;
}

export async function getData(key) {
  if (!KEYS.includes(key)) throw new Error('Unknown key ' + key);
  if (hasDb) {
    try {
      const raw = await redis(['GET', 'ppont:' + key]);
      if (raw != null) {
        const value = JSON.parse(raw);
        if (!Array.isArray(value) && typeof value === 'object') return { ...clone(seed[key]), ...value };
        return value;
      }
    } catch (e) {
      console.error('[store] read failed, using defaults:', e.message);
    }
    return clone(seed[key]);
  }
  if (!(key in mem)) mem[key] = clone(seed[key]);
  return mem[key];
}

export async function setData(key, value) {
  if (!KEYS.includes(key)) throw new Error('Unknown key ' + key);
  if (hasDb) await redis(['SET', 'ppont:' + key, JSON.stringify(value)]);
  else mem[key] = value;
}

export async function resetData(key) {
  if (hasDb) await redis(['DEL', 'ppont:' + key]);
  else delete mem[key];
}
