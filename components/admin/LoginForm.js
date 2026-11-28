'use client';
import { useState } from 'react';
import { Lock } from 'lucide-react';
import Logo from '../Logo';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const password = new FormData(e.currentTarget).get('password');
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    if (res.ok) window.location.reload();
    else { setError((await res.json()).error || 'Грешка'); setBusy(false); }
  }
  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={onSubmit}>
        <Logo dark />
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Lock size={20} /> Админ панел</h2>
        <p className="muted small">Въведете администраторската парола.</p>
        <div className="field"><label htmlFor="pw">Парола</label><input id="pw" name="password" type="password" autoFocus required autoComplete="current-password" /></div>
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>{busy ? 'Проверка…' : 'Вход'}</button>
        <p className="small" style={{ marginTop: 16, textAlign: 'center' }}><a href="/">← Към сайта</a></p>
      </form>
    </div>
  );
}
