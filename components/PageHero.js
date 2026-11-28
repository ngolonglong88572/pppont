import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export default function PageHero({ title, lead, crumbs = [], children }) {
  return (
    <section className="page-hero">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Навигационна пътека">
          <Link href="/">Начало</Link>
          {crumbs.map(([label, href]) => (
            <span key={label}>
              <ChevronRight size={14} />
              {href ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}
            </span>
          ))}
        </nav>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
