'use client';
import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X, Search } from 'lucide-react';

export const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
export function setPath(obj, path, value) {
  const keys = path.split('.');
  const copy = JSON.parse(JSON.stringify(obj));
  let cur = copy;
  keys.slice(0, -1).forEach((k) => { if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {}; cur = cur[k]; });
  cur[keys[keys.length - 1]] = value;
  return copy;
}

function eventsToText(events = []) {
  return events.map((e) => [e.date, e.time, e.location, e.text].join(' | ')).join('\n');
}
function textToEvents(text) {
  return String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [date = '', time = '', location = '', ...rest] = l.split('|').map((x) => x.trim());
      return { date, time, location, text: rest.join(' | ') };
    });
}

function FieldInput({ f, value, onChange }) {
  const id = `f-${f.path}`;
  if (f.type === 'textarea') return <textarea id={id} rows={f.rows || 5} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  if (f.type === 'select')
    return (
      <select id={id} value={value ?? ''} onChange={(e) => onChange(f.numeric ? Number(e.target.value) : e.target.value)}>
        {f.options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
      </select>
    );
  if (f.type === 'list') return <input id={id} value={(value || []).join(', ')} onChange={(e) => onChange(e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />;
  if (f.type === 'events')
    return <textarea id={id} rows={7} value={f._text ?? eventsToText(value)} onChange={(e) => onChange(e.target.value, true)} style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13 }} />;
  return <input id={id} type={f.type || 'text'} step={f.type === 'number' ? 'any' : undefined} value={value ?? ''} onChange={(e) => onChange(f.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)} />;
}

export default function CollectionEditor({ items, fields, columns, idKey = 'id', makeNew, onSave, searchKeys = [] }) {
  const [editing, setEditing] = useState(null); // { index, value }
  const [eventsText, setEventsText] = useState({});
  const [q, setQ] = useState('');

  const startEdit = (index) => {
    setEventsText({});
    setEditing({ index, value: index === -1 ? makeNew() : JSON.parse(JSON.stringify(items[index])) });
  };

  const commit = async () => {
    let v = editing.value;
    Object.entries(eventsText).forEach(([path, text]) => { v = setPath(v, path, textToEvents(text)); });
    const id = getPath(v, idKey);
    if (!id) return alert(`Полето „${fields.find((f) => f.path === idKey)?.label || idKey}“ е задължително.`);
    const dup = items.findIndex((it) => getPath(it, idKey) === id);
    if (dup !== -1 && dup !== editing.index) return alert('Вече съществува запис с този идентификатор.');
    const next = [...items];
    if (editing.index === -1) next.unshift(v);
    else next[editing.index] = v;
    const ok = await onSave(next);
    if (ok) setEditing(null);
  };

  const remove = async (index) => {
    if (!confirm('Сигурни ли сте, че искате да изтриете този запис?')) return;
    await onSave(items.filter((_, i) => i !== index));
  };

  const visible = items.map((it, i) => [it, i]).filter(([it]) => !q || searchKeys.some((k) => String(getPath(it, k) || '').toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      {editing && (
        <div className="editor">
          <div className="editor-head">
            <h3 style={{ margin: 0 }}>{editing.index === -1 ? 'Нов запис' : 'Редактиране'}</h3>
            <button className="btn btn-sm btn-outline" type="button" onClick={() => setEditing(null)}><X size={14} /> Затвори</button>
          </div>
          <div className="grid-2">
            {fields.map((f) => (
              <div className="field" key={f.path} style={f.full ? { gridColumn: '1 / -1' } : undefined}>
                <label htmlFor={`f-${f.path}`}>{f.label}</label>
                <FieldInput
                  f={{ ...f, _text: eventsText[f.path] }}
                  value={getPath(editing.value, f.path)}
                  onChange={(val, isEventsText) => {
                    if (isEventsText) setEventsText((t) => ({ ...t, [f.path]: val }));
                    else setEditing((e) => ({ ...e, value: setPath(e.value, f.path, val) }));
                  }}
                />
                {f.hint && <span className="hint">{f.hint}</span>}
              </div>
            ))}
          </div>
          <div className="editor-actions">
            <button className="btn btn-primary" type="button" onClick={commit}><Save size={16} /> Запази</button>
            <button className="btn btn-outline" type="button" onClick={() => setEditing(null)}>Отказ</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <div style={{ display: 'flex', gap: 10, padding: 14, borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
          {searchKeys.length > 0 && (
            <div className="office-search" style={{ flex: 1, minWidth: 200 }}>
              <Search size={18} />
              <input placeholder="Търсене…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          )}
          <button className="btn btn-primary" type="button" onClick={() => startEdit(-1)}><Plus size={16} /> Добави</button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}<th className="num">Действия</th></tr>
            </thead>
            <tbody>
              {visible.map(([it, i]) => (
                <tr key={getPath(it, idKey) || i}>
                  {columns.map((c) => <td key={c.label}>{c.render ? c.render(it) : String(getPath(it, c.path) ?? '')}</td>)}
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-sm btn-outline" type="button" onClick={() => startEdit(i)} title="Редактирай"><Pencil size={14} /></button>
                      <button className="btn btn-sm btn-danger" type="button" onClick={() => remove(i)} title="Изтрий"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!visible.length && <tr><td colSpan={columns.length + 1} className="muted">Няма записи.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
