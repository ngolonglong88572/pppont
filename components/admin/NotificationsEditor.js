'use client';
import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X, Send, EyeOff } from 'lucide-react';
import { shortDate } from '@/lib/format';

const LEVELS = { info: 'Информация', warning: 'Предупреждение', success: 'Добра новина' };
const empty = () => ({ id: `nt${Date.now().toString(36)}`, title: '', text: '', link: '', level: 'info', from: '', until: '', submitted: false, createdAt: new Date().toISOString() });

export default function NotificationsEditor({ items, onSave }) {
  const [editing, setEditing] = useState(null); // { index, value }

  const set = (k, v) => setEditing((e) => ({ ...e, value: { ...e.value, [k]: v } }));

  async function commit(submit) {
    const v = { ...editing.value };
    if (!v.title.trim()) return alert('Заглавието е задължително.');
    if (submit !== undefined) {
      v.submitted = submit;
      if (submit) v.submittedAt = new Date().toISOString();
    }
    const next = [...items];
    if (editing.index === -1) next.unshift(v);
    else next[editing.index] = v;
    if (await onSave(next)) setEditing(null);
  }

  const toggle = (i) => {
    const n = items[i];
    onSave(items.map((x, j) => (j === i ? { ...x, submitted: !n.submitted, submittedAt: !n.submitted ? new Date().toISOString() : x.submittedAt } : x)));
  };
  const remove = (i) => confirm('Изтриване на известието?') && onSave(items.filter((_, j) => j !== i));

  return (
    <>
      <p className="muted" style={{ marginTop: -8 }}>Публикуваните известия се показват най-горе на всички страници на сайта (под менюто). Можете да зададете период на показване.</p>

      {editing && (
        <div className="editor">
          <div className="editor-head">
            <h3 style={{ margin: 0 }}>{editing.index === -1 ? 'Ново известие' : 'Редактиране на известие'}</h3>
            <button className="btn btn-sm btn-outline" type="button" onClick={() => setEditing(null)}><X size={14} /> Затвори</button>
          </div>
          <div className="grid-2">
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>Заглавие *</label><input value={editing.value.title} onChange={(e) => set('title', e.target.value)} placeholder="напр. Забавяне на доставките заради снеговалеж" /></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label>Текст</label><textarea rows={3} value={editing.value.text} onChange={(e) => set('text', e.target.value)} /></div>
            <div className="field"><label>Линк (по избор)</label><input value={editing.value.link} onChange={(e) => set('link', e.target.value)} placeholder="/news/... или https://..." /></div>
            <div className="field"><label>Вид</label>
              <select value={editing.value.level} onChange={(e) => set('level', e.target.value)}>
                {Object.entries(LEVELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
            <div className="field"><label>Показвай от (по избор)</label><input type="date" value={editing.value.from} onChange={(e) => set('from', e.target.value)} /></div>
            <div className="field"><label>Показвай до (по избор)</label><input type="date" value={editing.value.until} onChange={(e) => set('until', e.target.value)} /></div>
          </div>
          <div className="editor-actions">
            <button className="btn btn-primary" type="button" onClick={() => commit(true)}><Send size={16} /> Запази и публикувай</button>
            <button className="btn btn-outline" type="button" onClick={() => commit()}><Save size={16} /> Запази {editing.value.submitted ? '' : 'като чернова'}</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: 14, borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" type="button" onClick={() => setEditing({ index: -1, value: empty() })}><Plus size={16} /> Ново известие</button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Заглавие</th><th>Вид</th><th>Период</th><th>Статус</th><th className="num">Действия</th></tr></thead>
            <tbody>
              {items.map((n, i) => (
                <tr key={n.id}>
                  <td><strong>{n.title}</strong>{n.text && <div className="muted small">{n.text.slice(0, 90)}{n.text.length > 90 ? '…' : ''}</div>}</td>
                  <td><span className={`badge ${n.level === 'warning' ? 'badge-amber' : n.level === 'success' ? 'badge-green' : ''}`}>{LEVELS[n.level] || n.level}</span></td>
                  <td className="small">{n.from || n.until ? `${n.from ? shortDate(n.from) : '…'} – ${n.until ? shortDate(n.until) : '…'}` : 'Без ограничение'}</td>
                  <td>{n.submitted ? <span className="badge badge-green">Публикувано</span> : <span className="badge badge-grey">Чернова</span>}</td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-sm btn-outline" type="button" onClick={() => toggle(i)} title={n.submitted ? 'Скрий от сайта' : 'Публикувай'}>{n.submitted ? <EyeOff size={14} /> : <Send size={14} />}</button>
                      <button className="btn btn-sm btn-outline" type="button" onClick={() => setEditing({ index: i, value: { ...empty(), ...n } })} title="Редактирай"><Pencil size={14} /></button>
                      <button className="btn btn-sm btn-danger" type="button" onClick={() => remove(i)} title="Изтрий"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!items.length && <tr><td colSpan={5} className="muted">Няма известия. Натиснете „Ново известие“.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
