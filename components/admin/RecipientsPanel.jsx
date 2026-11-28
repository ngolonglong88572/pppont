'use client';
import { useState } from 'react';
import { Plus, Trash2, X, Copy, Send } from 'lucide-react';

const EMPTY = { firstName: '', lastName: '', city: '', phone: '', email: '', channel: 'email', product: '', template: 'failed' };

function messageFor(r, origin) {
  const name = `${r.firstName} ${r.lastName}`.trim() || 'клиент';
  const product = r.product || 'вашата пратка';
  const city = r.city || 'вашия град';
  const link = `${origin}/v/${r.token}`;
  if (r.template === 'success') {
    return `Здравейте, ${name}, благодарим ви за покупката на ${product}. Очаквайте я в офиса в ${city} PPONT Office! За повече информация: ${link}`;
  }
  return `Здравейте, ${name}, съжаляваме да ви информираме, че ${product} не можа да бъде доставена. Моля, потвърдете адреса си тук: ${link}`;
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
      setMsg({ ok: true, text: `Линк: ${location.origin}/v/${json.recipient.token}` });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function remove(token) {
    if (!confirm('Да изтрия ли получателя?')) return;
    const res = await fetch(`/api/admin/recipients?token=${encodeURIComponent(token)}`, { method: 'DELETE' });
    if (res.ok) setItems((arr) => arr.filter((r) => r.token !== token));
  }

  async function copy(text, label) {
    try { await navigator.clipboard.writeText(text); setMsg({ ok: true, text: `${label}: копирано` }); }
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
              const url = `${typeof location !== 'undefined' ? location.origin : ''}/v/${r.token}`;
              return (
                <tr key={r.token}>
                  <td><strong>{r.firstName} {r.lastName}</strong></td>
                  <td>{r.city}</td>
                  <td>{r.channel === 'sms' ? <span className="badge">SMS</span> : <span className="badge">Имейл</span>}</td>
                  <td>
                    <span className={`badge ${r.template === 'success' ? 'badge-green' : 'badge-amber'}`}>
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
