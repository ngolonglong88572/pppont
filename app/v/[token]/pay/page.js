"use client";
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
    if (!card.name || card.number.replace(/\s/g, "").length < 12 || !card.exp || !card.cvv) {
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
            border: `1px solid ${B.border}`, borderRadius: 6,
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
    <div style={{ background: B.white, border: `1px solid ${B.border}`, borderRadius: B.radius, padding: 24, boxShadow: "0 1px 2px rgba(16,24,40,.06)" }}>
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
          border: `1px solid ${B.border}`, borderRadius: 4, color: B.muted, letterSpacing: 0.5,
        }}>{b}</span>
      ))}
    </div>
  );
}
