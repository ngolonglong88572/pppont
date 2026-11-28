'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Info, X } from 'lucide-react';

export default function Announcement({ text, link }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem('ppont_ann') === text) setHidden(true); } catch {}
  }, [text]);
  if (!text || hidden) return null;
  return (
    <div className="announcement" role="status">
      <div className="container">
        <Info size={18} />
        <span>{text}</span>
        {link && <Link href={link}>Научете повече →</Link>}
        <button type="button" aria-label="Затвори" onClick={() => { setHidden(true); try { sessionStorage.setItem('ppont_ann', text); } catch {} }}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
