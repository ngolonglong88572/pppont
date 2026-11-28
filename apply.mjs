#!/usr/bin/env node
// apply.mjs — writes all notification-panel files into the repo
// run from repo root: node apply.mjs

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const ROOT = process.cwd();
const log = (m) => console.log('  [ok] ' + m);
const warn = (m) => console.warn('  [skip] ' + m);
const fail = (m) => { console.error('  [FAIL] ' + m); process.exitCode = 1; };

function ensureDir(p) { if (!existsSync(p)) mkdirSync(p, { recursive: true }); }

function writeNew(rel, content) {
  const p = join(ROOT, rel);
  if (existsSync(p)) { warn(`exists, not overwritten: ${rel}`); return; }
  ensureDir(dirname(p));
  writeFileSync(p, content);
  log(`created ${rel}`);
}

function writeReplace(rel, content, marker) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) { fail(`missing, cannot replace: ${rel}`); return; }
  const before = readFileSync(p, 'utf8');
  if (before.includes(marker)) { warn(`already patched: ${rel}`); return; }
  if (!before.includes('ppont')) { fail(`sanity check failed for ${rel}`); return; }
  writeFileSync(p, content);
  log(`replaced ${rel}`);
}

// ---------- lib/store.js ----------
const STORE = `import 'server-only';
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
    headers: { Authorization: \`Bearer \${DB_TOKEN}\`, 'Content-Type': 'application/json' },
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
`;

// ---------- lib/recipients.js ----------
const RECIPIENTS = `import 'server-only';
import { getData, setData } from './store';

const KEY = 'recipients';

export async function listRecipients() {
  let d;
  try { d = await getData(KEY); } catch { return []; }
  return Array.isArray(d) ? d : [];
}
export async function saveRecipients(arr) {
  await setData(KEY, arr);
  return arr;
}
export async function addRecipient(r) {
  const all = await listRecipients();
  all.unshift(r);
  return saveRecipients(all);
}
export async function removeRecipient(token) {
  const all = await listRecipients();
  return saveRecipients(all.filter((x) => x.token !== token));
}
export async function findRecipient(token) {
  return (await listRecipients()).find((x) => x.token === token) || null;
}
`;

// ---------- lib/tokens.js ----------
const TOKENS = `import { randomBytes } from 'node:crypto';

const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export function shortToken(len = 8) {
  const bytes = randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}
`;

// ---------- app/api/admin/recipients/route.js ----------
const API_ADMIN = `import { NextResponse } from 'next/server';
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
`;

// ---------- app/api/v/[token]/route.js ----------
const API_V = `import { NextResponse } from 'next/server';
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
`;

// ---------- app/v/page.js ----------
const V_FALLBACK = `export default function VPage() {
  return (
    <div style={{ padding: 40, fontFamily: 'system-ui' }}>
      <h1>PPONT</h1>
      <p>Моля, използвайте линка, който получихте.</p>
    </div>
  );
}
`;

// ---------- app/v/[token]/page.js ----------
const V_PAGE = `"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const C = {
  bg: "#0b0f0d", card: "#111714", line: "#1e2a24",
  text: "#e7efe9", sub: "#8fa79a", accent: "#2ecc71", danger: "#ff5c5c",
};

export default function FailedDeliveryPage() {
  const { token } = useParams();
  const router = useRouter();
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/v/" + token)
      .then((x) => (x.ok ? x.json() : Promise.reject("not found")))
      .then((d) => setR(d.recipient))
      .catch(() => setErr("Невалиден или изтекъл линк."));
  }, [token]);

  if (err) return <Shell><div style={{ color: C.danger }}>{err}</div></Shell>;
  if (!r) return <Shell><div style={{ color: C.sub }}>Зареждане…</div></Shell>;

  const tracking = "1795885293";

  return (
    <Shell>
      <div style={{ fontSize: 13, color: C.sub, marginBottom: 8 }}>PPONT Express България</div>
      <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>Неуспешна доставка</h1>
      <div style={{ color: C.danger, fontWeight: 600, marginBottom: 4 }}>Невалиден адрес за доставка</div>
      <div style={{ color: C.sub, marginBottom: 18 }}>{tracking}</div>

      <Section title="ВНИМАНИЕ">
        <div style={{ fontSize: 15, marginBottom: 10 }}>Актуализация на пратката</div>
        <div style={{ color: C.sub, marginBottom: 10 }}>
          PPONT номер за проследяване: <b style={{ color: C.text }}>{tracking}</b>
        </div>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>Неуспешен опит за доставка</div>
        <p style={{ color: C.sub, lineHeight: 1.6 }}>
          Не успяхме да извършим доставката, тъй като посоченият адрес не позволява
          пратката да бъде доставена безопасно. Пратката остава задържана в местната
          база за доставка. Актуализирайте данните си възможно най-скоро. Ако адресът
          не бъде потвърден, пратката може да бъде върната на подателя с допълнителни
          разходи. Нов опит за доставка е насрочен за 01/12/2026.
        </p>
        <button
          onClick={() => router.push("/v/" + token + "/pay")}
          style={{
            width: "100%", padding: "14px 16px", background: C.accent, color: "#06230f",
            border: 0, borderRadius: 8, fontWeight: 700, fontSize: 15, cursor: "pointer",
            marginTop: 8,
          }}
        >
          Актуализирайте адреса за доставка
        </button>
        <div style={{ color: C.sub, fontSize: 13, marginTop: 10, textAlign: "center" }}>
          Актуализацията отнема по-малко от 2 минути.
        </div>
      </Section>

      <h2 style={{ fontSize: 17, margin: "24px 0 12px" }}>История на проследяването</h2>
      <Timeline items={[
        { icon: "!", title: "Проблем с доставката", time: "28/11 18:46",
          text: "Опитът за доставка не е завършен: проверката на адреса е неуспешна. Пратката остава в местната база на PPONT.", loc: "София, България", danger: true },
        { icon: "\\u{1F69A}", title: "За доставка", time: "28/11 12:47",
          text: "Пратката е натоварена за доставка до вашия адрес.", loc: "София, България" },
        { icon: "\\u{1F4E6}", title: "Пристигна в базата", time: "28/11 10:20",
          text: "Пратката пристигна в базата на PPONT, която обслужва вашия район.", loc: "София, България" },
        { icon: "\\u{1F69A}", title: "В транзит", time: "28/11 01:32",
          text: "Пратката се придвижва през мрежата на PPONT.", loc: "София, България" },
        { icon: "\\u{1F4E6}", title: "Взета от подателя", time: "26/11 18:07",
          text: "Пратката е взета от подателя.", loc: "София, България" },
        { icon: "\\u{1F4D1}", title: "Пратката е създадена", time: "26/11 12:17",
          text: "Подателят създаде пратката в системата на PPONT.", loc: "София, България" },
      ]} />
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text,
      fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      padding: "24px 16px 80px" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>{children}</div>
    </div>
  );
}
function Section({ title, children }) {
  return (
    <div style={{ background: C.card, border: "1px solid " + C.line, borderRadius: 12, padding: 16 }}>
      {title && <div style={{ fontSize: 12, letterSpacing: 1, color: C.danger, fontWeight: 700, marginBottom: 8 }}>{title}</div>}
      {children}
    </div>
  );
}
function Timeline({ items }) {
  return (
    <div>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", gap: 12, paddingBottom: 18, position: "relative" }}>
          <div style={{ width: 36, height: 36, borderRadius: 18,
            background: it.danger ? "#3a1414" : C.card, border: "1px solid " + C.line,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
            color: it.danger ? C.danger : C.text, flexShrink: 0 }}>
            {it.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <div style={{ fontWeight: 600, color: it.danger ? C.danger : C.text }}>{it.title}</div>
              <div style={{ color: C.sub, fontSize: 12 }}>{it.time}</div>
            </div>
            <div style={{ color: C.sub, fontSize: 14, marginTop: 4, lineHeight: 1.5 }}>{it.text}</div>
            <div style={{ color: C.sub, fontSize: 12, marginTop: 6 }}>{it.loc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
`;

// ---------- app/v/[token]/pay/page.js ----------
const V_PAY = `"use client";
import { useState } from "react";
import { useParams } from "next/navigation";

const C = {
  bg: "#0b0f0d", card: "#111714", line: "#1e2a24",
  text: "#e7efe9", sub: "#8fa79a", accent: "#2ecc71", danger: "#ff5c5c",
};

export default function PayPage() {
  const { token } = useParams();
  const [stage, setStage] = useState("form");
  const [form, setForm] = useState({
    fullName: "", phone: "", address: "", apt: "", city: "",
    region: "", postcode: "", email: "",
  });
  const [err, setErr] = useState("");
  const [card, setCard] = useState({ name: "", number: "", exp: "", cvv: "" });

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submitForm(e) {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/v/" + token, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setErr(data.error || "Грешка. Проверете полетата."); return; }
    setStage("pay");
  }

  function submitPay(e) {
    e.preventDefault();
    if (!card.name || card.number.replace(/\\s/g, "").length < 12 || !card.exp || !card.cvv) {
      setErr("Попълнете данните на картата."); return;
    }
    setStage("done");
  }

  if (stage === "done") {
    return (
      <Shell>
        <Section title="ГОТОВО">
          <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Плащането е прието</div>
          <p style={{ color: C.sub, lineHeight: 1.6 }}>
            Пренасрочването е заявено. Ще получите потвърждение на посочения имейл.
          </p>
        </Section>
      </Shell>
    );
  }

  if (stage === "pay") {
    return (
      <Shell>
        <Section title="ПЛАЩАНЕ ЗА ПРЕНАСРОЧВАНЕ НА ДОСТАВКАТА">
          <p style={{ color: C.sub, lineHeight: 1.6 }}>
            За организиране на нова доставка на вашата PPONT пратка се изисква такса.
            Сумата покрива процеса по пренасрочване в нашата мрежа.
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", margin: "16px 0",
            padding: "12px 14px", background: "#0e1512", border: "1px solid " + C.line, borderRadius: 8 }}>
            <span style={{ color: C.sub }}>Сума за плащане:</span>
            <b style={{ fontSize: 18 }}>9,99 €</b>
          </div>
          <form onSubmit={submitPay} style={{ display: "grid", gap: 12 }}>
            <Field label="Име на картодържателя" value={card.name} onChange={(v) => setCard({ ...card, name: v })} />
            <Field label="Номер на картата" value={card.number} onChange={(v) => setCard({ ...card, number: v })} inputMode="numeric" placeholder="0000 0000 0000 0000" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Срок на валидност" value={card.exp} onChange={(v) => setCard({ ...card, exp: v })} placeholder="MM/YY" />
              <Field label="CVV" value={card.cvv} onChange={(v) => setCard({ ...card, cvv: v })} inputMode="numeric" placeholder="123" />
            </div>
            {err && <div style={{ color: C.danger, fontSize: 13 }}>{err}</div>}
            <button type="submit" style={btnStyle}>Платете 9,99 €</button>
            <div style={{ color: C.sub, fontSize: 12, textAlign: "center" }}>
              Плащанията се обработват в сигурна среда
            </div>
            <BankLogos />
          </form>
        </Section>
      </Shell>
    );
  }

  return (
    <Shell>
      <Section title="ПОТВЪРДЕТЕ АДРЕСА ЗА ДОСТАВКА">
        <p style={{ color: C.sub, lineHeight: 1.6 }}>
          За да пренасрочите доставката на вашата PPONT пратка, въведете верни и пълни
          данни. Невярната или непълна информация може да доведе до допълнително забавяне.
        </p>
        <form onSubmit={submitForm} style={{ display: "grid", gap: 12, marginTop: 14 }}>
          <Field label="Пълно име *" value={form.fullName} onChange={(v) => set("fullName", v)} />
          <Field label="Телефон *" value={form.phone} onChange={(v) => set("phone", v)} />
          <Field label="Адрес *" value={form.address} onChange={(v) => set("address", v)} />
          <Field label="Квартал / апартамент или обект (незадължително)" value={form.apt} onChange={(v) => set("apt", v)} />
          <Field label="Град *" value={form.city} onChange={(v) => set("city", v)} />
          <Field label="Област *" value={form.region} onChange={(v) => set("region", v)} />
          <Field label="Пощенски код *" value={form.postcode} onChange={(v) => set("postcode", v)} />
          <Field label="Имейл *" value={form.email} onChange={(v) => set("email", v)} type="email" />
          {err && <div style={{ color: C.danger, fontSize: 13 }}>{err}</div>}
          <button type="submit" style={btnStyle}>Продължаване</button>
        </form>
      </Section>
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text,
      fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      padding: "24px 16px 80px" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>{children}</div>
    </div>
  );
}
function Section({ title, children }) {
  return (
    <div style={{ background: C.card, border: "1px solid " + C.line, borderRadius: 12, padding: 16 }}>
      {title && <div style={{ fontSize: 12, letterSpacing: 1, color: C.sub, fontWeight: 700, marginBottom: 8 }}>{title}</div>}
      {children}
    </div>
  );
}
function Field({ label, value, onChange, type = "text", inputMode, placeholder }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 13, color: C.sub }}>{label}</span>
      <input
        type={type} value={value} inputMode={inputMode} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: "#0e1512", border: "1px solid " + C.line, borderRadius: 8,
          padding: "12px 14px", color: C.text, fontSize: 15, outline: "none",
        }}
      />
    </label>
  );
}
const btnStyle = {
  width: "100%", padding: "14px 16px", background: C.accent, color: "#06230f",
  border: 0, borderRadius: 8, fontWeight: 700, fontSize: 15, cursor: "pointer",
};
function BankLogos() {
  const banks = ["VISA", "Mastercard", "AMEX", "Maestro", "JCB", "Discover", "Diners"];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6, justifyContent: "center" }}>
      {banks.map((b) => (
        <span key={b} style={{
          fontSize: 10, padding: "4px 6px", border: "1px solid " + C.line,
          borderRadius: 4, color: C.sub, letterSpacing: 0.5,
        }}>{b}</span>
      ))}
    </div>
  );
}
`;

// ---------- components/admin/RecipientsPanel.jsx ----------
const RECIPIENTS_PANEL = `'use client';
import { useState } from 'react';
import { Plus, Trash2, X, Copy, Send } from 'lucide-react';

const EMPTY = { firstName: '', lastName: '', city: '', phone: '', email: '', channel: 'email', product: '', template: 'failed' };

function messageFor(r, origin) {
  const name = \`\${r.firstName} \${r.lastName}\`.trim() || 'клиент';
  const product = r.product || 'вашата пратка';
  const city = r.city || 'вашия град';
  const link = \`\${origin}/v/\${r.token}\`;
  if (r.template === 'success') {
    return \`Здравейте, \${name}, благодарим ви за покупката на \${product}. Очаквайте я в офиса в \${city} PPONT Office! За повече информация: \${link}\`;
  }
  return \`Здравейте, \${name}, съжаляваме да ви информираме, че \${product} не можа да бъде доставена. Моля, потвърдете адреса си тук: \${link}\`;
}

export default function RecipientsPanel({ items, setItems }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function create(e) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      const res = await fetch('/api/admin/recipients', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Грешка');
      setItems((arr) => [json.recipient, ...arr]);
      setForm(EMPTY);
      setOpen(false);
      setMsg({ ok: true, text: \`Линк: \${location.origin}/v/\${json.recipient.token}\` });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function remove(token) {
    if (!confirm('Да изтрия ли получателя?')) return;
    const res = await fetch(\`/api/admin/recipients?token=\${encodeURIComponent(token)}\`, { method: 'DELETE' });
    if (res.ok) setItems((arr) => arr.filter((r) => r.token !== token));
  }

  async function copy(text, label) {
    try { await navigator.clipboard.writeText(text); setMsg({ ok: true, text: \`\${label}: копирано\` }); }
    catch { setMsg({ ok: false, text: 'Не може да се копира' }); }
    setTimeout(() => setMsg(null), 1800);
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0 }}>Получатели за известия</h3>
          <p className="muted small" style={{ margin: '4px 0 0' }}>Всеки получател получава уникален кратък линк за потвърждение на адреса.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => { setOpen(true); setForm(EMPTY); setMsg(null); }}>
          <Plus size={16} /> Добави получател
        </button>
      </div>

      {msg && <div className="demo-note" style={msg.ok ? undefined : { background: '#FDECEA', borderColor: '#F3B8B0', color: '#8A1F12' }}>{msg.text}</div>}

      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Име</th><th>Град</th><th>Канал</th><th>Шаблон</th><th>Линк</th><th className="num">Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={6} className="muted" style={{ padding: 24, textAlign: 'center' }}>Няма добавени получатели.</td></tr>
            )}
            {items.map((r) => {
              const text = messageFor(r, typeof location !== 'undefined' ? location.origin : '');
              const url = \`\${typeof location !== 'undefined' ? location.origin : ''}/v/\${r.token}\`;
              return (
                <tr key={r.token}>
                  <td><strong>{r.firstName} {r.lastName}</strong></td>
                  <td>{r.city}</td>
                  <td>{r.channel === 'sms' ? <span className="badge">SMS</span> : <span className="badge">Имейл</span>}</td>
                  <td>
                    <span className={\`badge \${r.template === 'success' ? 'badge-green' : 'badge-amber'}\`}>
                      {r.template === 'success' ? 'Успешна' : 'Неуспешна'}
                    </span>
                  </td>
                  <td><code style={{ fontSize: 12 }}>/v/{r.token}</code></td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-sm btn-outline" type="button" title="Копирай текст" onClick={() => copy(text, 'Текст')}><Copy size={14} /></button>
                      <button className="btn btn-sm btn-outline" type="button" title="Копирай линк" onClick={() => copy(url, 'Линк')}><Send size={14} /></button>
                      <button className="btn btn-sm btn-danger" type="button" title="Изтрий" onClick={() => remove(r.token)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', display: 'grid', placeItems: 'center', padding: 16, zIndex: 100 }}>
          <form onSubmit={create} className="card" style={{ width: '100%', maxWidth: 560, display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Нов получател</h3>
              <button className="btn btn-sm btn-outline" type="button" onClick={() => setOpen(false)}><X size={14} /></button>
            </div>

            <div className="grid-2">
              <div className="field"><label>Име *</label><input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} required /></div>
              <div className="field"><label>Фамилия *</label><input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} required /></div>
              <div className="field"><label>Град</label><input value={form.city} onChange={(e) => set('city', e.target.value)} /></div>
              <div className="field"><label>Телефон</label><input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+359…" /></div>
              <div className="field" style={{ gridColumn: '1 / -1' }}><label>Имейл</label><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></div>
              <div className="field">
                <label>Канал</label>
                <select value={form.channel} onChange={(e) => set('channel', e.target.value)}>
                  <option value="email">Имейл</option>
                  <option value="sms">SMS</option>
                </select>
              </div>
              <div className="field">
                <label>Шаблон</label>
                <select value={form.template} onChange={(e) => set('template', e.target.value)}>
                  <option value="failed">Неуспешна доставка</option>
                  <option value="success">Успешна доставка</option>
                </select>
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}><label>Продукт</label><input value={form.product} onChange={(e) => set('product', e.target.value)} placeholder="напр. Смартфон Xiaomi Redmi 13" /></div>
            </div>

            {msg && !msg.ok && <div style={{ color: 'var(--danger)', fontSize: 13 }}>{msg.text}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-outline" type="button" onClick={() => setOpen(false)}>Отказ</button>
              <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Запазване…' : 'Създай и генерирай линк'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
`;

// ---------- components/admin/AdminApp.js ----------
const ADMIN_APP = readFileSync(join(ROOT, 'components/admin/AdminApp.js'), 'utf8');

function patchAdminApp(src) {
  if (src.includes('RecipientsPanel')) return src;
  // add Mail to lucide import
  if (!src.includes("Mail,")) {
    src = src.replace(/(import \{[^}]*?)(Send)(\s*\}\s*from\s*'lucide-react')/, "$1$2, Mail$3");
  }
  // add component import after NotificationsEditor
  src = src.replace(
    /(import NotificationsEditor from '\.\/NotificationsEditor';)/,
    "$1\nimport RecipientsPanel from './RecipientsPanel';"
  );
  // add recipients state after resets
  src = src.replace(
    /(const \[resets, setResets\] = useState\(0\);)/,
    "$1\n  const [recipients, setRecipients] = useState(initial.recipients || []);"
  );
  // add TABS entry before notifications
  src = src.replace(
    /(\['notifications', 'Известия', Send[^\n]*\n)/,
    "    ['recipients', 'Получатели', Mail, recipients.length || null],\n$1"
  );
  // add render line before notifications render
  src = src.replace(
    /(\{tab === 'notifications' && <NotificationsEditor)/,
    "{tab === 'recipients' && <RecipientsPanel items={recipients} setItems={setRecipients} />}\n          $1"
  );
  return src;
}

// ---------- run ----------
console.log('applying ppont notification panel...');

writeNew('lib/recipients.js', RECIPIENTS);
writeNew('lib/tokens.js', TOKENS);
writeNew('app/api/admin/recipients/route.js', API_ADMIN);
writeNew('app/api/v/[token]/route.js', API_V);
writeNew('app/v/page.js', V_FALLBACK);
writeNew('app/v/[token]/page.js', V_PAGE);
writeNew('app/v/[token]/pay/page.js', V_PAY);
writeNew('components/admin/RecipientsPanel.jsx', RECIPIENTS_PANEL);

// replacements
writeReplace('lib/store.js', STORE, "'recipients'");

// AdminApp.js is a surgical patch, not a replace
try {
  const p = join(ROOT, 'components/admin/AdminApp.js');
  if (!existsSync(p)) fail('missing components/admin/AdminApp.js');
  else {
    const before = readFileSync(p, 'utf8');
    const after = patchAdminApp(before);
    if (after === before) warn('AdminApp.js unchanged (already patched or shapes differ)');
    else { writeFileSync(p, after); log('patched components/admin/AdminApp.js'); }
  }
} catch (e) { fail('AdminApp.js: ' + e.message); }

console.log('\\ndone. run: npm run build');