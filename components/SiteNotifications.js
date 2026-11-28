'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Info, TriangleAlert, CircleCheck, X } from 'lucide-react';

const ICONS = { info: Info, warning: TriangleAlert, success: CircleCheck };

export default function SiteNotifications({ items }) {
  const [hidden, setHidden] = useState([]);
  useEffect(() => {
    try { setHidden(JSON.parse(sessionStorage.getItem('ppont_nt') || '[]')); } catch {}
  }, []);
  const close = (id) => {
    const next = [...hidden, id];
    setHidden(next);
    try { sessionStorage.setItem('ppont_nt', JSON.stringify(next)); } catch {}
  };
  const list = items.filter((n) => !hidden.includes(n.id));
  if (!list.length) return null;
  return list.map((n) => {
    const Icon = ICONS[n.level] || Info;
    return (
      <div key={n.id} className={`site-note ${n.level || 'info'}`} role="status">
        <div className="container">
          <Icon size={18} />
          <span><strong>{n.title}</strong>{n.text ? ` — ${n.text}` : ''}</span>
          {n.link && (n.link.startsWith('/') ? <Link href={n.link}>Повече →</Link> : <a href={n.link} target="_blank" rel="noopener noreferrer">Повече →</a>)}
          <button type="button" aria-label="Затвори" onClick={() => close(n.id)}><X size={16} /></button>
        </div>
      </div>
    );
  });
}
