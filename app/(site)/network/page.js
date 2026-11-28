import Link from 'next/link';
import { Globe, Plane } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { NETWORK } from '@/lib/content';

export const metadata = { title: 'Международна мрежа' };

export default function NetworkPage() {
  return (
    <>
      <PageHero title="Международна мрежа" lead="Чрез партньорства с водещи международни превозвачи Еконт свързва България с над 220 държави и територии." crumbs={[['За нас', '/about'], ['Международна мрежа']]} />
      <section className="section">
        <div className="container">
          <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {NETWORK.map((n) => (
              <div key={n.region} className="card feature-card">
                <span className="icon-box"><Globe size={20} /></span>
                <h3>{n.region}</h3>
                <p>{n.countries}</p>
                <p style={{ marginTop: 10 }}><Plane size={14} style={{ verticalAlign: -2 }} /> <strong>Основни хъбове:</strong> {n.hubs}</p>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 24, flexWrap: 'wrap' }}>
            <Link href="/international" className="btn btn-primary">Международни пратки</Link>
            <Link href="/international#zones" className="btn btn-outline">Тарифи по зони</Link>
          </div>
        </div>
      </section>
    </>
  );
}
