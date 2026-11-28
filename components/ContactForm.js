'use client';
import { useState } from 'react';
import { Send, CircleCheck } from 'lucide-react';

const TYPES = {
  contact: 'Запитване',
  complaint: 'Рекламация',
  grievance: 'Жалба',
  feedback: 'Обратна връзка',
};

export default function ContactForm({ type = 'contact', fixedType = false, title, showShipment = true, defaultShipment = '', extraFields = [], submitLabel = 'Изпрати съобщението' }) {
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const [kind, setKind] = useState(type);

  async function onSubmit(e) {
    e.preventDefault();
    setState('sending');
    setError('');
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries());
    data.type = fixedType ? type : kind;
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Грешка при изпращане');
      setState('sent');
      e.target.reset();
    } catch (err) {
      setError(err.message);
      setState('idle');
    }
  }

  if (state === 'sent') {
    return (
      <div className="form-success">
        <CircleCheck size={40} />
        <h3>Благодарим ви!</h3>
        <p>Съобщението е получено. Наш служител ще се свърже с вас в рамките на 1 работен ден.</p>
        <button className="btn btn-outline" type="button" onClick={() => setState('idle')}>Ново съобщение</button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      {title && <h3 className="form-title">{title}</h3>}
      {!fixedType && (
        <div className="field">
          <label>Тип на запитването</label>
          <div className="segmented">
            {Object.entries(TYPES).map(([k, v]) => (
              <button type="button" key={k} className={kind === k ? 'active' : ''} onClick={() => setKind(k)}>{v}</button>
            ))}
          </div>
        </div>
      )}
      <div className="grid-2">
        <div className="field"><label htmlFor={`${type}-name`}>Име и фамилия *</label><input id={`${type}-name`} name="name" required maxLength={120} /></div>
        <div className="field"><label htmlFor={`${type}-phone`}>Телефон *</label><input id={`${type}-phone`} name="phone" required maxLength={40} placeholder="+359 ..." /></div>
      </div>
      <div className="grid-2">
        <div className="field"><label htmlFor={`${type}-email`}>Имейл *</label><input id={`${type}-email`} type="email" name="email" required maxLength={160} /></div>
        {showShipment ? (
          <div className="field"><label htmlFor={`${type}-ship`}>Номер на пратка</label><input id={`${type}-ship`} name="shipment" maxLength={40} placeholder="PP..." defaultValue={defaultShipment} /></div>
        ) : <div />}
      </div>
      {extraFields.length > 0 && (
        <div className="grid-2">
          {extraFields.map((f) => (
            <div className="field" key={f.name}>
              <label htmlFor={`${type}-${f.name}`}>{f.label}{f.required ? ' *' : ''}</label>
              {f.options ? (
                <select id={`${type}-${f.name}`} name={f.name} required={f.required}>
                  {f.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input id={`${type}-${f.name}`} name={f.name} type={f.type || 'text'} required={f.required} placeholder={f.placeholder} />
              )}
            </div>
          ))}
        </div>
      )}
      <div className="field"><label htmlFor={`${type}-msg`}>Съобщение *</label><textarea id={`${type}-msg`} name="message" required rows={5} maxLength={4000} /></div>
      <label className="check"><input type="checkbox" required /> <span>Съгласен/на съм личните ми данни да бъдат обработени съгласно <a href="/legal/privacy" target="_blank">Съобщението за поверителност</a>.</span></label>
      {error && <p className="form-error">{error}</p>}
      <button className="btn btn-primary" type="submit" disabled={state === 'sending'}>
        <Send size={16} /> {state === 'sending' ? 'Изпращане…' : submitLabel}
      </button>
    </form>
  );
}
