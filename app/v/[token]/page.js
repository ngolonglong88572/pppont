"use client";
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
        <div style={{ background: B.white, border: `1px solid ${B.border}`, borderRadius: B.radius, padding: 32, textAlign: "center" }}>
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
    <div style={{ background: B.white, border: `1px solid ${B.border}`, borderRadius: B.radius, padding: 24, boxShadow: "0 1px 2px rgba(16,24,40,.06)" }}>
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
