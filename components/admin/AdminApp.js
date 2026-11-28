'use client';
import { useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Package, Newspaper, MapPin, Calculator, Inbox, Settings, LogOut, ExternalLink, Database, TriangleAlert, Save, Plus, Trash2, Check, RotateCcw, Send, Mail } from 'lucide-react';
import Logo from '../Logo';
import CollectionEditor from './CollectionEditor';
import NotificationsEditor from './NotificationsEditor';
import RecipientsPanel from './RecipientsPanel';
import { STAGES, CITIES } from '@/lib/seed';
import { fmtDate, shortDate } from '@/lib/format';

const TYPE_LABELS = { contact: 'Запитване', complaint: 'Рекламация', grievance: 'Жалба', feedback: 'Обратна връзка', courier: 'Заявка за куриер', business: 'Бизнес профил', career: 'Кандидатура', fraud: 'Сигнал за измама' };
const FIELD_LABELS = { phone: 'Телефон', email: 'Имейл', shipment: 'Пратка', city: 'Град', address: 'Адрес', date: 'Дата', pieces: 'Пакети', company: 'Фирма', eik: 'ЕИК', volume: 'Обем', platform: 'Платформа', position: 'Позиция', channel: 'Канал', sourceContact: 'Подател на съобщението' };

const today = () => new Date().toISOString().slice(0, 10);

export default function AdminApp({ initial, hasDb }) {
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [resets, setResets] = useState(0);
  const [recipients, setRecipients] = useState(initial.recipients || []);

  const notify = (text, err = false) => {
    setToast({ text, err });
    setTimeout(() => setToast(null), 2600);
  };

  async function save(key, value) {
    try {
      const res = await fetch(`/api/admin/data/${key}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Грешка');
      setData((d) => ({ ...d, [key]: value }));
      notify('Промените са запазени');
      return true;
    } catch (e) {
      notify(e.message, true);
      return false;
    }
  }

  async function reset(key) {
    if (!confirm('Възстановяване на началните данни за този раздел? Текущите промени ще бъдат изгубени.')) return;
    const res = await fetch(`/api/admin/data/${key}`, { method: 'DELETE' });
    const json = await res.json();
    if (res.ok) { setData((d) => ({ ...d, [key]: json.value })); setResets((r) => r + 1); notify('Възстановени са началните данни'); }
    else notify(json.error || 'Грешка', true);
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.reload();
  }

  const unread = data.messages.filter((m) => !m.read).length;
  const TABS = [
    ['dashboard', 'Табло', LayoutDashboard],
    ['shipments', 'Пратки', Package, data.shipments.length],
    ['news', 'Новини', Newspaper, data.news.length],
    ['offices', 'Офиси', MapPin, data.offices.length],
    ['pricing', 'Цени', Calculator],
    ['messages', 'Съобщения', Inbox, unread || null],
        ['recipients', 'Получатели', Mail, recipients.length || null],
['notifications', 'Известия', Send, (data.notifications || []).filter((n) => !n.submitted).length || null],
    ['settings', 'Настройки', Settings],
  ];
  const title = TABS.find((t) => t[0] === tab)[1];
  const ResetBtn = ({ k }) => <button className="btn btn-outline btn-sm" type="button" onClick={() => reset(k)}><RotateCcw size={14} /> Начални данни</button>;

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Logo />
        <nav>
          {TABS.map(([k, l, Icon, count]) => (
            <button key={k} type="button" className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>
              <Icon size={18} /> {l} {count ? <span className="count">{count}</span> : null}
            </button>
          ))}
        </nav>
        <Link href="/" className="side-link" target="_blank"><ExternalLink size={18} /> Към сайта</Link>
        <button type="button" className="side-link" onClick={logout}><LogOut size={18} /> Изход</button>
      </aside>

      <div>
        <div className="admin-mobile-nav">
          {TABS.map(([k, l]) => <button key={k} type="button" className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
          <button type="button" onClick={logout}>Изход</button>
        </div>
        <main className="admin-main">
          <div className="admin-top">
            <h1>{title}</h1>
            {['shipments', 'news', 'offices', 'pricing', 'settings'].includes(tab) && <ResetBtn k={tab} />}
          </div>

          {!hasDb && (
            <div className="demo-note">
              <TriangleAlert size={16} />
              <span><strong>Временно съхранение.</strong> Няма свързана база данни — промените се пазят в паметта на сървъра и могат да се изгубят при нов deploy или рестарт. Във Vercel добавете <strong>Upstash Redis</strong> (Storage → Marketplace) към проекта, за да се пазят постоянно. Вижте README.md.</span>
            </div>
          )}

          {tab === 'dashboard' && <Dashboard data={data} hasDb={hasDb} setTab={setTab} />}

          {tab === 'shipments' && (
            <CollectionEditor
              items={data.shipments}
              idKey="number"
              searchKeys={['number', 'sender.name', 'recipient.name', 'recipient.city']}
              onSave={(v) => save('shipments', v)}
              makeNew={() => ({ number: `PP${Date.now().toString().slice(-10)}BG`, stage: 1, status: 'Пратката е приета в офис', service: 'От офис до адрес', weight: '1 кг', pieces: 1, expected: today(), cod: '—', sender: { name: '', city: 'София', phone: '' }, recipient: { name: '', city: '', phone: '', address: '' }, events: [{ date: today(), time: new Date().toTimeString().slice(0, 5), location: 'София', text: 'Пратката е приета в офис' }] })}
              columns={[
                { label: 'Номер', render: (s) => <strong>{s.number}</strong> },
                { label: 'Етап', render: (s) => <span className={`badge ${s.stage >= 4 ? 'badge-green' : s.stage === 3 ? 'badge-amber' : ''}`}>{STAGES[s.stage]}</span> },
                { label: 'Подател', render: (s) => `${s.sender?.name} (${s.sender?.city})` },
                { label: 'Получател', render: (s) => `${s.recipient?.name} (${s.recipient?.city})` },
                { label: 'Очаквана', render: (s) => shortDate(s.expected) },
                { label: 'Тест', render: (s) => <a href={`/tracking?n=${s.number}`} target="_blank" rel="noreferrer">Проследи</a> },
              ]}
              fields={[
                { path: 'number', label: 'Номер на пратка *', hint: 'Напр. PP1000245781BG' },
                { path: 'stage', label: 'Етап', type: 'select', numeric: true, options: STAGES.map((s, i) => [i, `${i} – ${s}`]) },
                { path: 'status', label: 'Текст на статуса', full: true },
                { path: 'service', label: 'Услуга' },
                { path: 'expected', label: 'Очаквана дата на доставка', type: 'date' },
                { path: 'weight', label: 'Тегло' },
                { path: 'pieces', label: 'Брой части', type: 'number' },
                { path: 'cod', label: 'Наложен платеж', hint: 'напр. 29.00 € или —' },
                { path: 'sender.name', label: 'Подател – име' },
                { path: 'sender.city', label: 'Подател – град' },
                { path: 'sender.phone', label: 'Подател – телефон' },
                { path: 'recipient.name', label: 'Получател – име' },
                { path: 'recipient.city', label: 'Получател – град' },
                { path: 'recipient.phone', label: 'Получател – телефон' },
                { path: 'recipient.address', label: 'Получател – адрес' },
                { path: 'events', label: 'История (по едно събитие на ред: ГГГГ-ММ-ДД | ЧЧ:ММ | Място | Описание)', type: 'events', full: true },
              ]}
            />
          )}

          {tab === 'news' && (
            <CollectionEditor
              items={data.news}
              searchKeys={['title', 'category']}
              onSave={(v) => save('news', v)}
              makeNew={() => ({ id: `n${Date.now().toString(36)}`, slug: '', category: 'Новини', date: today(), title: '', excerpt: '', body: '' })}
              columns={[
                { label: 'Заглавие', render: (n) => <strong>{n.title}</strong> },
                { label: 'Категория', render: (n) => <span className="badge">{n.category}</span> },
                { label: 'Дата', render: (n) => fmtDate(n.date) },
                { label: 'Линк', render: (n) => <a href={`/news/${n.slug}`} target="_blank" rel="noreferrer">/news/{n.slug}</a> },
              ]}
              fields={[
                { path: 'title', label: 'Заглавие', full: true },
                { path: 'slug', label: 'Адрес (slug) *', hint: 'Само латиница, цифри и тирета, напр. nova-usluga' },
                { path: 'category', label: 'Категория', type: 'select', options: ['Новини', 'Съобщение', 'Услуги', 'Сигурност', 'Устойчивост', 'Бизнес'] },
                { path: 'date', label: 'Дата', type: 'date' },
                { path: 'id', label: 'ID' },
                { path: 'excerpt', label: 'Кратко описание', type: 'textarea', rows: 2, full: true },
                { path: 'body', label: 'Текст (празен ред = нов абзац)', type: 'textarea', rows: 10, full: true },
              ]}
            />
          )}

          {tab === 'offices' && (
            <CollectionEditor
              items={data.offices}
              searchKeys={['name', 'city', 'address']}
              onSave={(v) => save('offices', v)}
              makeNew={() => ({ id: `of-${Date.now().toString(36)}`, type: 'office', name: '', city: 'София', address: '', lat: 42.6977, lng: 23.3219, phone: '0700 12 345', hours: { weekdays: '08:30 – 19:00', saturday: '09:00 – 14:00', sunday: 'Почивен ден' }, services: ['Наложен платеж'] })}
              columns={[
                { label: 'Име', render: (o) => <strong>{o.name}</strong> },
                { label: 'Вид', render: (o) => <span className="badge">{o.type === 'locker' ? 'Автомат' : 'Офис'}</span> },
                { label: 'Град', path: 'city' },
                { label: 'Адрес', path: 'address' },
                { label: 'Пон–Пет', path: 'hours.weekdays' },
              ]}
              fields={[
                { path: 'name', label: 'Име', full: true },
                { path: 'id', label: 'ID *' },
                { path: 'type', label: 'Вид', type: 'select', options: [['office', 'Офис'], ['locker', 'Автомат за пратки']] },
                { path: 'city', label: 'Град', type: 'select', options: CITIES },
                { path: 'address', label: 'Адрес' },
                { path: 'lat', label: 'Географска ширина (lat)', type: 'number', hint: 'Десен клик в Google Maps → копирайте координатите' },
                { path: 'lng', label: 'Географска дължина (lng)', type: 'number' },
                { path: 'phone', label: 'Телефон' },
                { path: 'hours.weekdays', label: 'Работно време Пон – Пет' },
                { path: 'hours.saturday', label: 'Събота' },
                { path: 'hours.sunday', label: 'Неделя' },
                { path: 'services', label: 'Услуги (разделени със запетая)', type: 'list', full: true },
              ]}
            />
          )}

          {tab === 'pricing' && <PricingEditor key={`p${resets}`} value={data.pricing} onSave={(v) => save('pricing', v)} />}
          {tab === 'messages' && <Messages items={data.messages} onSave={(v) => save('messages', v)} />}

          {tab === 'recipients' && <RecipientsPanel items={recipients} setItems={setRecipients} />}
          {tab === 'notifications' && <NotificationsEditor items={data.notifications || []} onSave={(v) => save('notifications', v)} />}
          {tab === 'settings' && <SettingsEditor key={`s${resets}`} value={data.settings} onSave={(v) => save('settings', v)} />}
        </main>
      </div>
      {toast && <div className={`toast ${toast.err ? 'err' : ''}`}>{toast.text}</div>}
    </div>
  );
}

function Dashboard({ data, hasDb, setTab }) {
  const transit = data.shipments.filter((s) => s.stage < 4).length;
  const unread = data.messages.filter((m) => !m.read);
  return (
    <>
      <div className="admin-grid-4">
        <div className="card stat-card"><b>{data.shipments.length}</b><span>демо пратки ({transit} в процес)</span></div>
        <div className="card stat-card"><b>{unread.length}</b><span>непрочетени съобщения</span></div>
        <div className="card stat-card"><b>{data.offices.length}</b><span>офиса и автомата</span></div>
        <div className="card stat-card"><b>{data.news.length}</b><span>новини</span></div>
      </div>
      <div className="two-col">
        <div className="card">
          <h3>Последни съобщения</h3>
          {unread.length === 0 && <p className="muted">Няма нови съобщения.</p>}
          {unread.slice(0, 5).map((m) => (
            <div key={m.id} className="msg-item">
              <strong>{m.name}</strong> <span className="badge">{TYPE_LABELS[m.type] || m.type}</span>
              <div className="msg-meta">{new Date(m.createdAt).toLocaleString('bg-BG')} · {m.email}</div>
            </div>
          ))}
          <button className="btn btn-outline btn-sm" type="button" onClick={() => setTab('messages')} style={{ marginTop: 12 }}>Всички съобщения</button>
        </div>
        <div className="card">
          <h3><Database size={18} style={{ verticalAlign: -3 }} /> Съхранение</h3>
          {hasDb ? <p><span className="badge badge-green">Свързано</span> Upstash Redis — промените се пазят постоянно.</p> : <p><span className="badge badge-amber">Временно</span> Данните са в паметта на сървъра.</p>}
          <h3 style={{ marginTop: 20 }}>Бързи връзки</h3>
          <ul className="doc-list">
            <li><a href="/" target="_blank">Начална страница</a></li>
            <li><a href={`/tracking?n=${data.shipments[0]?.number || ''}`} target="_blank">Тест на проследяването</a></li>
            <li><a href="/prices#calculator" target="_blank">Калкулатор</a></li>
            <li><a href="/offices" target="_blank">Офиси</a></li>
          </ul>
        </div>
      </div>
    </>
  );
}

function Messages({ items, onSave }) {
  const [filter, setFilter] = useState('all');
  const list = items.filter((m) => filter === 'all' || (filter === 'unread' ? !m.read : m.type === filter));
  const update = (id, patch) => onSave(items.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const remove = (id) => confirm('Изтриване на съобщението?') && onSave(items.filter((m) => m.id !== id));
  const types = [...new Set(items.map((m) => m.type))];
  return (
    <div className="card">
      <div className="segmented" style={{ marginBottom: 12 }}>
        <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Всички ({items.length})</button>
        <button type="button" className={filter === 'unread' ? 'active' : ''} onClick={() => setFilter('unread')}>Непрочетени</button>
        {types.map((t) => <button key={t} type="button" className={filter === t ? 'active' : ''} onClick={() => setFilter(t)}>{TYPE_LABELS[t] || t}</button>)}
      </div>
      {list.length === 0 && <p className="muted">Няма съобщения. Съобщенията от формите на сайта (контакт, рекламации, заявки за куриер, бизнес профил, кандидатури, сигнали за измами) ще се появят тук.</p>}
      {list.map((m) => (
        <div key={m.id} className={`msg-item ${m.read ? '' : 'unread'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <div><strong>{m.name}</strong> <span className="badge">{TYPE_LABELS[m.type] || m.type}</span></div>
            <span className="muted small">{new Date(m.createdAt).toLocaleString('bg-BG')}</span>
          </div>
          <div className="msg-meta">
            {Object.keys(FIELD_LABELS).filter((k) => m[k]).map((k) => (
              <span key={k}>{FIELD_LABELS[k]}: {k === 'email' ? <a href={`mailto:${m.email}`}>{m.email}</a> : k === 'shipment' ? <a href={`/tracking?n=${m.shipment}`} target="_blank" rel="noreferrer">{m.shipment}</a> : m[k]}</span>
            ))}
          </div>
          <p className="msg-text">{m.message}</p>
          <div className="row-actions" style={{ justifyContent: 'flex-start' }}>
            <button className="btn btn-sm btn-outline" type="button" onClick={() => update(m.id, { read: !m.read })}><Check size={14} /> {m.read ? 'Непрочетено' : 'Прочетено'}</button>
            <a className="btn btn-sm btn-outline" href={`mailto:${m.email}?subject=${encodeURIComponent('PPONT: ' + (TYPE_LABELS[m.type] || 'Запитване'))}`}>Отговори</a>
            <button className="btn btn-sm btn-danger" type="button" onClick={() => remove(m.id)}><Trash2 size={14} /> Изтрий</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function SettingsEditor({ value, onSave }) {
  const [v, setV] = useState(value);
  const F = [
    ['siteName', 'Име на сайта'], ['companyName', 'Име на фирмата (за copyright)'],
    ['heroTitle', 'Заглавие на началната страница', true], ['heroSubtitle', 'Подзаглавие', true, 'textarea'],
    ['heroImage', 'Фоново изображение (URL, по избор)', true, 'text', 'Ако е празно, се показва векторна илюстрация.'],
    ['announcement', 'Текст на съобщението под менюто (празно = скрито)', true], ['announcementLink', 'Линк на съобщението'],
    ['phone', 'Телефон'], ['phoneNote', 'Бележка към телефона'], ['email', 'Имейл'], ['businessEmail', 'Имейл за бизнес клиенти'],
    ['supportHours', 'Работно време на поддръжката'], ['address', 'Адрес на централния офис', true],
    ['mainSiteUrl', 'Линк към основния сайт (долу във футъра)'], ['facebook', 'Facebook URL'], ['instagram', 'Instagram URL'], ['linkedin', 'LinkedIn URL'], ['youtube', 'YouTube URL'],
  ];
  return (
    <div className="card">
      <div className="grid-2">
        {F.map(([k, l, full, type, hint]) => (
          <div className="field" key={k} style={full ? { gridColumn: '1 / -1' } : undefined}>
            <label htmlFor={`s-${k}`}>{l}</label>
            {type === 'textarea' ? <textarea id={`s-${k}`} rows={3} value={v[k] || ''} onChange={(e) => setV({ ...v, [k]: e.target.value })} /> : <input id={`s-${k}`} value={v[k] || ''} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}
            {hint && <span className="hint">{hint}</span>}
          </div>
        ))}
      </div>
      <button className="btn btn-primary" type="button" onClick={() => onSave(v)}><Save size={16} /> Запази настройките</button>
    </div>
  );
}

function PricingEditor({ value, onSave }) {
  const [p, setP] = useState(value);
  const num = (k) => (e) => setP({ ...p, [k]: e.target.value === '' ? '' : Number(e.target.value) });
  const setRow = (list, i, k, val) => setP({ ...p, [list]: p[list].map((r, j) => (j === i ? { ...r, [k]: val } : r)) });
  const addRow = (list, row) => setP({ ...p, [list]: [...p[list], row] });
  const delRow = (list, i) => setP({ ...p, [list]: p[list].filter((_, j) => j !== i) });
  const n = (v) => (v === '' ? '' : Number(v));

  return (
    <>
      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Общи параметри</h3>
        <div className="grid-3">
          <div className="field"><label>Валута</label><input value={p.currency} onChange={(e) => setP({ ...p, currency: e.target.value })} /></div>
          <div className="field"><label>Включено тегло в базовата цена (кг)</label><input type="number" step="any" value={p.includedKg} onChange={num('includedKg')} /></div>
          <div className="field"><label>Цена за всеки следващ кг</label><input type="number" step="any" value={p.perKg} onChange={num('perKg')} /></div>
          <div className="field"><label>Делител за обемно тегло</label><input type="number" value={p.volumetricDivisor} onChange={num('volumetricDivisor')} /></div>
          <div className="field"><label>Отстъпка в същия град (%)</label><input type="number" step="any" value={p.sameCityDiscount} onChange={num('sameCityDiscount')} /></div>
          <div className="field"><label>Обявена стойност (%)</label><input type="number" step="any" value={p.insurancePercent} onChange={num('insurancePercent')} /></div>
          <div className="field"><label>Наложен платеж (%)</label><input type="number" step="any" value={p.codPercent} onChange={num('codPercent')} /></div>
          <div className="field"><label>Наложен платеж – минимум</label><input type="number" step="any" value={p.codMin} onChange={num('codMin')} /></div>
        </div>
      </div>

      {[
        { list: 'methods', title: 'Начини на доставка (вътрешни)', cols: [['label', 'Име'], ['base', 'Базова цена', true], ['days', 'Срок']], row: { id: `m${Date.now()}`, label: 'Нов метод', base: 0, days: '1 работен ден' } },
        { list: 'extras', title: 'Допълнителни услуги', cols: [['label', 'Име'], ['price', 'Цена', true]], row: { id: `e${Date.now()}`, label: 'Нова услуга', price: 0 } },
        { list: 'zones', title: 'Международни зони', cols: [['name', 'Име (Зона – държави)'], ['base', 'До 1 кг', true], ['perKg', 'Всеки следващ кг', true], ['days', 'Срок']], row: { id: `z${Date.now()}`, name: 'Нова зона – ', base: 0, perKg: 0, days: '' } },
      ].map(({ list, title, cols, row }) => (
        <div className="card" key={list} style={{ marginBottom: 16, padding: 0 }}>
          <div style={{ padding: '16px 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>{title}</h3>
            <button className="btn btn-sm btn-outline" type="button" onClick={() => addRow(list, row)}><Plus size={14} /> Ред</button>
          </div>
          <div style={{ overflowX: 'auto', padding: 16 }}>
            <table className="table">
              <thead><tr>{cols.map(([, l]) => <th key={l}>{l}</th>)}<th /></tr></thead>
              <tbody>
                {p[list].map((r, i) => (
                  <tr key={r.id}>
                    {cols.map(([k, , isNum]) => (
                      <td key={k}><input type={isNum ? 'number' : 'text'} step="any" value={r[k]} onChange={(e) => setRow(list, i, k, isNum ? n(e.target.value) : e.target.value)} style={isNum ? { width: 110 } : undefined} /></td>
                    ))}
                    <td className="num"><button className="btn btn-sm btn-danger" type="button" onClick={() => delRow(list, i)}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <button className="btn btn-primary" type="button" onClick={() => onSave(p)}><Save size={16} /> Запази цените</button>
    </>
  );
}
