#!/usr/bin/env node
// apply2.mjs — rebrand Еконт → Еконт + restyle /v pages
// run from repo root: node apply2.mjs

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const ROOT = process.cwd();
const log = (m) => console.log('  [ok] ' + m);
const warn = (m) => console.warn('  [skip] ' + m);
const fail = (m) => { console.error('  [FAIL] ' + m); process.exitCode = 1; };

// ---------- 1. recursive text replace over safe paths ----------
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', 'public']);
const SKIP_FILES = new Set(['apply.mjs', 'apply2.mjs', 'package-lock.json', 'repomix-output.xml', 'README.md']);
const SAFE_EXT = new Set(['.js', '.jsx', '.ts', '.tsx', '.css', '.json', '.mjs']);

// Еконт → Еконт, but only in display strings.
// We do a careful replace: exact "Еконт" (case-sensitive), also "ППОНТ" if any.
function replacePPONT(src) {
  return src
    .replace(/\bППОНТ\b/g, 'Еконт')
    .replace(/\bPPONT\b/g, 'Еконт');
}

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue;
      // skip admin + api (internal, no rebrand needed, and don't want Еконт renamed in storage keys)
      if (name === 'admin' && dir.endsWith(join('app'))) continue;
      if (name === 'api' && dir.endsWith(join('app'))) continue;
      if (name === 'admin' && dir.endsWith(join('components'))) continue;
      walk(full, out);
    } else {
      if (SKIP_FILES.has(name)) continue;
      const ext = name.slice(name.lastIndexOf('.'));
      if (!SAFE_EXT.has(ext)) continue;
      out.push(full);
    }
  }
}

const files = [];
walk(ROOT, files);
let changed = 0;
for (const f of files) {
  const before = readFileSync(f, 'utf8');
  const after = replacePPONT(before);
  if (after !== before) {
    writeFileSync(f, after);
    changed++;
    log(`rebranded ${relative(ROOT, f)}`);
  }
}
console.log(`  [ok] ${changed} file(s) rebranded`);

// ---------- 2. overwrite /v/ pages with site-matching blue design ----------
function writeReplace(rel, content) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) { fail(`missing: ${rel}`); return; }
  writeFileSync(p, content);
  log(`replaced ${rel}`);
}

const B_COMMENT = `// Site-matching light theme for /v/* pages — same palette as globals.css`;

const V_PAGE = `"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const B = {
  brand: "#1E326F",
  brand700: "#14224d",
  brand50: "#EEF1F8",
  grey: "#F4F5F7",
  text: "#202124",
  muted: "#646B78",
  border: "#E2E5EA",
  danger: "#B42318",
  white: "#FFFFFF",
  radius: 10,
  font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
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

  if (err) {
    return (
      <Shell>
        <div style={{ background: B.white, border: \`1px solid \${B.border}\`, borderRadius: B.radius, padding: 32, textAlign: "center" }}>
          <div style={{ color: B.danger, fontSize: 16 }}>{err}</div>
        </div>
      </Shell>
    );
  }
  if (!r) {
    return <Shell><div style={{ color: B.muted, textAlign: "center", padding: 40 }}>Зареждане…</div></Shell>;
  }

  const tracking = r.tracking || "1795885293";

  return (
    <Shell>
      <div style={{ fontSize: 13, color: B.muted, marginBottom: 8 }}>Еконт Express България</div>
      <h1 style={{ fontSize: 28, fontWeight: 700, margin: "0 0 6px", color: B.text, letterSpacing: "-.01em" }}>
        Неуспешна доставка
      </h1>
      <div style={{ color: B.danger, fontWeight: 600, marginBottom: 4 }}>Невалиден адрес за доставка</div>
      <div style={{ color: B.muted, marginBottom: 20, fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 14 }}>{tracking}</div>

      <Card>
        <div style={{ fontSize: 12, letterSpacing: 1, color: B.danger, fontWeight: 700, marginBottom: 10 }}>
          ВНИМАНИЕ
        </div>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>Актуализация на пратката</div>
        <div style={{ color: B.muted, marginBottom: 14, fontSize: 14 }}>
          Еконт номер за проследяване: <b style={{ color: B.text }}>{tracking}</b>
        </div>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>Неуспешен опит за доставка</div>
        <p style={{ color: B.muted, lineHeight: 1.65, fontSize: 14, margin: "0 0 18px" }}>
          Не успяхме да извършим доставката, тъй като посоченият адрес не позволява
          пратката да бъде доставена безопасно. Пратката остава задържана в местната
          база за доставка. Актуализирайте данните си възможно най-скоро. Ако адресът
          не бъде потвърден, пратката може да бъде върната на подателя с допълнителни
          разходи. Нов опит за доставка е насрочен за 01/12/2026.
        </p>
        <button
          onClick={() => router.push("/v/" + token + "/pay")}
          style={{
            width: "100%", padding: "14px 20px", background: B.brand, color: "#fff",
            border: 0, borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: "pointer",
            transition: "background .18s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = B.brand700)}
          onMouseOut={(e) => (e.currentTarget.style.background = B.brand)}
        >
          Актуализирайте адреса за доставка
        </button>
        <div style={{ color: B.muted, fontSize: 13, marginTop: 12, textAlign: "center" }}>
          Актуализацията отнема по-малко от 2 минути.
        </div>
      </Card>

      <h2 style={{ fontSize: 20, fontWeight: 700, margin: "32px 0 16px" }}>История на проследяването</h2>
      <Timeline items={[
        { icon: "!", title: "Проблем с доставката", time: "28/11 18:46",
          text: "Опитът за доставка не е завършен: проверката на адреса е неуспешна. Пратката остава в местната база на Еконт.", loc: "София, България", danger: true },
        { icon: "🚚", title: "За доставка", time: "28/11 12:47",
          text: "Пратката е натоварена за доставка до вашия адрес.", loc: "София, България" },
        { icon: "📦", title: "Пристигна в базата", time: "28/11 10:20",
          text: "Пратката пристигна в базата на Еконт, която обслужва вашия район.", loc: "София, България" },
        { icon: "🚚", title: "В транзит", time: "28/11 01:32",
          text: "Пратката се придвижва през мрежата на Еконт.", loc: "София, България" },
        { icon: "📦", title: "Взета от подателя", time: "26/11 18:07",
          text: "Пратката е взета от подателя.", loc: "София, България" },
        { icon: "📑", title: "Пратката е създадена", time: "26/11 12:17",
          text: "Подателят създаде пратката в системата на Еконт.", loc: "София, България" },
      ]} />
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: B.grey, color: B.text, fontFamily: B.font, padding: "32px 16px 80px" }}>
      <div style={{ maxWidth: 620, margin: "0 auto" }}>{children}</div>
    </div>
  );
}

function Card({ children }) {
  return (
    <div style={{ background: B.white, border: \`1px solid \${B.border}\`, borderRadius: B.radius, padding: 24, boxShadow: "0 1px 2px rgba(16,24,40,.06)" }}>
      {children}
    </div>
  );
}

function Timeline({ items }) {
  return (
    <Card>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", gap: 14, paddingBottom: i === items.length - 1 ? 0 : 20, position: "relative" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 18,
            background: it.danger ? "#FDF1F0" : B.brand50,
            color: it.danger ? B.danger : B.brand,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 15, flexShrink: 0,
          }}>
            {it.icon}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 2 }}>
              <div style={{ fontWeight: 600, color: it.danger ? B.danger : B.text, fontSize: 15 }}>{it.title}</div>
              <div style={{ color: B.muted, fontSize: 12.5, flexShrink: 0 }}>{it.time}</div>
            </div>
            <div style={{ color: B.muted, fontSize: 14, lineHeight: 1.55 }}>{it.text}</div>
            <div style={{ color: B.muted, fontSize: 12.5, marginTop: 6 }}>{it.loc}</div>
          </div>
        </div>
      ))}
    </Card>
  );
}
`;

const V_PAY = `"use client";
import { useState } from "react";
import { useParams } from "next/navigation";

const B = {
  brand: "#1E326F",
  brand700: "#14224d",
  brand50: "#EEF1F8",
  grey: "#F4F5F7",
  text: "#202124",
  muted: "#646B78",
  border: "#E2E5EA",
  danger: "#B42318",
  white: "#FFFFFF",
  radius: 10,
  font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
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

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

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
        <Card>
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ width: 56, height: 56, borderRadius: 28, background: B.brand50, color: B.brand, display: "grid", placeItems: "center", margin: "0 auto 16px", fontSize: 26 }}>✓</div>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Плащането е прието</div>
            <p style={{ color: B.muted, lineHeight: 1.6, margin: 0, fontSize: 14 }}>
              Пренасрочването е заявено. Ще получите потвърждение на посочения имейл.
            </p>
          </div>
        </Card>
      </Shell>
    );
  }

  if (stage === "pay") {
    return (
      <Shell>
        <SectionTitle>Плащане за пренасрочване на доставката</SectionTitle>
        <Card>
          <p style={{ color: B.muted, lineHeight: 1.6, fontSize: 14, marginTop: 0 }}>
            За организиране на нова доставка на вашата Еконт пратка се изисква такса.
            Сумата покрива процеса по пренасрочване в нашата мрежа.
          </p>
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            margin: "16px 0", padding: "14px 16px", background: B.brand50,
            border: \`1px solid \${B.border}\`, borderRadius: 6,
          }}>
            <span style={{ color: B.muted, fontSize: 14 }}>Сума за плащане:</span>
            <b style={{ fontSize: 20, color: B.brand }}>9,99 €</b>
          </div>
          <form onSubmit={submitPay} style={{ display: "grid", gap: 14 }}>
            <Field label="Име на картодържателя" value={card.name} onChange={(v) => setCard({ ...card, name: v })} />
            <Field label="Номер на картата" value={card.number} onChange={(v) => setCard({ ...card, number: v })} inputMode="numeric" placeholder="0000 0000 0000 0000" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="Срок на валидност" value={card.exp} onChange={(v) => setCard({ ...card, exp: v })} placeholder="MM/YY" />
              <Field label="CVV" value={card.cvv} onChange={(v) => setCard({ ...card, cvv: v })} inputMode="numeric" placeholder="123" />
            </div>
            {err && <div style={{ color: B.danger, fontSize: 13 }}>{err}</div>}
            <Btn type="submit">Платете 9,99 €</Btn>
            <div style={{ color: B.muted, fontSize: 12, textAlign: "center" }}>
              Плащанията се обработват в сигурна среда
            </div>
            <BankLogos />
          </form>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      <SectionTitle>Потвърдете адреса за доставка</SectionTitle>
      <Card>
        <p style={{ color: B.muted, lineHeight: 1.6, fontSize: 14, marginTop: 0 }}>
          За да пренасрочите доставката на вашата Еконт пратка, въведете верни и пълни
          данни. Невярната или непълна информация може да доведе до допълнително забавяне.
        </p>
        <form onSubmit={submitForm} style={{ display: "grid", gap: 14, marginTop: 4 }}>
          <Field label="Пълно име *" value={form.fullName} onChange={(v) => set("fullName", v)} />
          <Field label="Телефон *" value={form.phone} onChange={(v) => set("phone", v)} />
          <Field label="Адрес *" value={form.address} onChange={(v) => set("address", v)} />
          <Field label="Квартал / апартамент или обект (незадължително)" value={form.apt} onChange={(v) => set("apt", v)} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Град *" value={form.city} onChange={(v) => set("city", v)} />
            <Field label="Област *" value={form.region} onChange={(v) => set("region", v)} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label="Пощенски код *" value={form.postcode} onChange={(v) => set("postcode", v)} />
            <Field label="Имейл *" value={form.email} onChange={(v) => set("email", v)} type="email" />
          </div>
          {err && <div style={{ color: B.danger, fontSize: 13 }}>{err}</div>}
          <Btn type="submit">Продължаване</Btn>
        </form>
      </Card>
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: B.grey, color: B.text, fontFamily: B.font, padding: "32px 16px 80px" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>{children}</div>
    </div>
  );
}
function SectionTitle({ children }) {
  return <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 16px", letterSpacing: "-.01em" }}>{children}</h1>;
}
function Card({ children }) {
  return (
    <div style={{ background: B.white, border: \`1px solid \${B.border}\`, borderRadius: B.radius, padding: 24, boxShadow: "0 1px 2px rgba(16,24,40,.06)" }}>
      {children}
    </div>
  );
}
function Field({ label, value, onChange, type = "text", inputMode, placeholder }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: B.text }}>{label}</span>
      <input
        type={type} value={value} inputMode={inputMode} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%", height: 44, padding: "0 12px", background: B.white,
          border: "1px solid #CDD2DA", borderRadius: 6, color: B.text, fontSize: 15,
          outline: "none", boxSizing: "border-box",
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = B.brand; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(30,50,111,.15)"; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = "#CDD2DA"; e.currentTarget.style.boxShadow = "none"; }}
      />
    </label>
  );
}
function Btn({ children, ...p }) {
  return (
    <button {...p} style={{
      width: "100%", height: 44, padding: "0 20px", background: B.brand, color: "#fff",
      border: 0, borderRadius: 6, fontWeight: 600, fontSize: 15, cursor: "pointer",
      transition: "background .18s",
    }}
    onMouseOver={(e) => (e.currentTarget.style.background = B.brand700)}
    onMouseOut={(e) => (e.currentTarget.style.background = B.brand)}
    >{children}</button>
  );
}
function BankLogos() {
  const banks = ["VISA", "Mastercard", "AMEX", "Maestro", "JCB", "Discover", "Diners"];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6, justifyContent: "center" }}>
      {banks.map((b) => (
        <span key={b} style={{
          fontSize: 10, fontWeight: 600, padding: "5px 8px",
          border: \`1px solid \${B.border}\`, borderRadius: 4, color: B.muted, letterSpacing: 0.5,
        }}>{b}</span>
      ))}
    </div>
  );
}
`;

const V_FALLBACK = `export default function VPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#F4F5F7", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif', display: "grid", placeItems: "center", padding: 24 }}>
      <div style={{ background: "#fff", border: "1px solid #E2E5EA", borderRadius: 10, padding: 32, maxWidth: 420, textAlign: "center" }}>
        <h1 style={{ margin: "0 0 8px", fontSize: 24, color: "#202124" }}>Еконт</h1>
        <p style={{ margin: 0, color: "#646B78", fontSize: 14, lineHeight: 1.6 }}>
          Моля, използвайте линка, който получихте.
        </p>
      </div>
    </div>
  );
}
`;

writeReplace('app/v/[token]/page.js', V_PAGE);
writeReplace('app/v/[token]/pay/page.js', V_PAY);
writeReplace('app/v/page.js', V_FALLBACK);

// ---------- 3. note for logo files ----------
console.log('');
console.log('  NOTE: the favicon and white Еконт logo are binary files — drop them in yourself:');
console.log('    public/favicon.ico   (or overwrite app/icon.svg if your E is an SVG)');
console.log('    public/ekont-logo-white.svg   (and .png if you have PNG)');
console.log('    then edit components/Logo.js to use next/image with those paths.');
console.log('');
console.log('done. run: npm run build');