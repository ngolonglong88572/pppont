'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calculator as CalcIcon, MapPin, Scale, Ruler, Truck, Plus, Banknote, Info, Clock, ArrowRight } from 'lucide-react';
import { calcPrice, money } from '@/lib/pricing';

export default function Calculator({ pricing, cities }) {
  const [scope, setScope] = useState('domestic');
  const [form, setForm] = useState({
    from: 'София', to: 'Варна', zone: pricing.zones[0]?.id, method: pricing.methods[0]?.id,
    weight: 1, length: 30, width: 20, height: 15, extras: [], cod: false, codAmount: 50, insurance: false, declared: 100,
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const toggleExtra = (id) => set('extras', form.extras.includes(id) ? form.extras.filter((x) => x !== id) : [...form.extras, id]);
  const result = useMemo(() => calcPrice(pricing, { ...form, scope }), [pricing, form, scope]);
  const cur = pricing.currency;

  return (
    <div className="calc">
      <div className="card">
        <h3><CalcIcon size={20} /> Калкулатор за цена на доставка</h3>
        <div className="demo-note"><Info size={16} /><span>Демонстрационен калкулатор. Цените се управляват от админ панела и са с включен ДДС.</span></div>

        <div className="calc-section">
          <h4>Вид пратка</h4>
          <div className="segmented">
            <button type="button" className={scope === 'domestic' ? 'active' : ''} onClick={() => setScope('domestic')}>В България</button>
            <button type="button" className={scope === 'international' ? 'active' : ''} onClick={() => setScope('international')}>Международна</button>
          </div>
        </div>

        <div className="calc-section">
          <h4><MapPin size={14} style={{ verticalAlign: -2 }} /> Маршрут</h4>
          {scope === 'domestic' ? (
            <div className="grid-2">
              <div className="field">
                <label htmlFor="c-from">Населено място на подателя</label>
                <select id="c-from" value={form.from} onChange={(e) => set('from', e.target.value)}>
                  {cities.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="c-to">Населено място на получателя</label>
                <select id="c-to" value={form.to} onChange={(e) => set('to', e.target.value)}>
                  {cities.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          ) : (
            <div className="grid-2">
              <div className="field">
                <label>Подател</label>
                <select value={form.from} onChange={(e) => set('from', e.target.value)}>
                  {cities.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="c-zone">Държава / зона на получателя</label>
                <select id="c-zone" value={form.zone} onChange={(e) => set('zone', e.target.value)}>
                  {pricing.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>

        {scope === 'domestic' && (
          <div className="calc-section">
            <h4><Truck size={14} style={{ verticalAlign: -2 }} /> Начин на доставка</h4>
            <div className="method-grid">
              {pricing.methods.map((m) => (
                <button type="button" key={m.id} className={`method ${form.method === m.id ? 'active' : ''}`} onClick={() => set('method', m.id)}>
                  <strong>{m.label}</strong>
                  <span>от {money(m.base, cur)} · {m.days}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="calc-section">
          <h4><Scale size={14} style={{ verticalAlign: -2 }} /> Тегло и размери</h4>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="c-w">Тегло (кг)</label>
              <input id="c-w" type="number" min="0.1" max="1000" step="0.1" value={form.weight} onChange={(e) => set('weight', e.target.value)} />
            </div>
            <div className="field">
              <label><Ruler size={13} style={{ verticalAlign: -2 }} /> Размери Д × Ш × В (см)</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input aria-label="Дължина" type="number" min="1" value={form.length} onChange={(e) => set('length', e.target.value)} />
                <input aria-label="Ширина" type="number" min="1" value={form.width} onChange={(e) => set('width', e.target.value)} />
                <input aria-label="Височина" type="number" min="1" value={form.height} onChange={(e) => set('height', e.target.value)} />
              </div>
              <span className="hint">Обемно тегло: {result.volumetric} кг · Таксува се: {result.billable} кг</span>
            </div>
          </div>
        </div>

        <div className="calc-section">
          <h4><Plus size={14} style={{ verticalAlign: -2 }} /> Допълнителни услуги</h4>
          <div className="extras-grid">
            {pricing.extras.map((ex) => (
              <label key={ex.id} className="check">
                <input type="checkbox" checked={form.extras.includes(ex.id)} onChange={() => toggleExtra(ex.id)} />
                <span>{ex.label}</span>
                <span className="muted">+{money(ex.price, cur)}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="calc-section">
          <h4><Banknote size={14} style={{ verticalAlign: -2 }} /> Наложен платеж и обявена стойност</h4>
          <div className="grid-2">
            <div>
              <label className="check"><input type="checkbox" checked={form.cod} onChange={(e) => set('cod', e.target.checked)} /> <span>Наложен платеж</span></label>
              {form.cod && (
                <div className="field"><label htmlFor="c-cod">Сума за събиране ({cur})</label><input id="c-cod" type="number" min="0" value={form.codAmount} onChange={(e) => set('codAmount', e.target.value)} /></div>
              )}
            </div>
            <div>
              <label className="check"><input type="checkbox" checked={form.insurance} onChange={(e) => set('insurance', e.target.checked)} /> <span>Обявена стойност (застраховка)</span></label>
              {form.insurance && (
                <div className="field"><label htmlFor="c-dec">Стойност на пратката ({cur})</label><input id="c-dec" type="number" min="0" value={form.declared} onChange={(e) => set('declared', e.target.value)} /></div>
              )}
            </div>
          </div>
        </div>
      </div>

      <aside className="card calc-result" aria-live="polite">
        <span className="muted small">Ориентировъчна цена</span>
        <div className="total">{money(result.total, cur)}</div>
        <span className="muted small">с ДДС</span>
        <p style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '14px 0 0' }}><Clock size={16} /> <strong>{result.days}</strong></p>
        <ul className="calc-lines">
          {result.lines.map((l, i) => (
            <li key={i}><span>{l.label}</span><span>{l.value < 0 ? '−' : ''}{money(Math.abs(l.value), cur)}</span></li>
          ))}
        </ul>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link href="/send#courier" className="btn btn-primary">Заяви куриер <ArrowRight size={16} /></Link>
          <Link href="/offices" className="btn btn-outline">Намери офис</Link>
        </div>
      </aside>
    </div>
  );
}
