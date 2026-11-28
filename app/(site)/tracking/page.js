import Link from 'next/link';
import { Check, Package, Truck, Warehouse, House, FilePlus2, SearchX, Info, RotateCcw, Bell, CircleHelp } from 'lucide-react';
import PageHero from '@/components/PageHero';
import TrackForm from '@/components/TrackForm';
import { getData } from '@/lib/store';
import { STAGES } from '@/lib/seed';
import { fmtDate, shortDate } from '@/lib/format';

export const metadata = { title: 'Проследяване на пратка' };

const STAGE_ICONS = [FilePlus2, Package, Warehouse, Truck, House];

export default async function TrackingPage({ searchParams }) {
  const sp = await searchParams;
  const number = String(sp?.n || '').trim().toUpperCase().replace(/\s+/g, '');
  const shipments = await getData('shipments');
  const ship = number ? shipments.find((s) => s.number.toUpperCase() === number) : null;
  const events = ship ? [...ship.events].sort((a, b) => (`${a.date} ${a.time}` < `${b.date} ${b.time}` ? 1 : -1)) : [];
  const demo = shipments.slice(0, 4).map((s) => s.number);

  return (
    <>
      <PageHero title="Проследяване на пратка" lead="Въведете номера на товарителницата, за да видите къде се намира вашата пратка в реално време." crumbs={[['Проследяване']]}>
        <div style={{ maxWidth: 720, marginTop: 20 }}>
          <TrackForm defaultValue={number} large />
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <div className="demo-note">
            <Info size={16} />
            <div>
              <strong>Демонстрационна система.</strong> Проследяването използва примерни пратки, управлявани от админ панела. Опитайте с:
              <div className="demo-numbers">
                {demo.map((d) => <Link key={d} href={`/tracking?n=${d}`}>{d}</Link>)}
              </div>
            </div>
          </div>

          {!number && (
            <div className="feature-grid">
              {[
                ['Къде е номерът на пратката?', 'Номерът започва с „PP“ и съдържа 12 символа. Ще го откриете в SMS съобщението, имейла от подателя или в разписката от офиса.'],
                ['Кога ще получа пратката?', 'Вътрешните пратки се доставят на следващия работен ден. Прогнозната дата се вижда веднага след въвеждане на номера.'],
                ['Пратката не се открива?', 'Информацията се появява след приемане на пратката от куриер или в офис. Ако проблемът продължава, свържете се с нас.'],
              ].map(([t, d]) => (
                <div className="card feature-card" key={t}>
                  <span className="icon-box"><CircleHelp size={20} /></span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          )}

          {number && !ship && (
            <div className="card not-found">
              <SearchX size={48} />
              <h2>Пратка с номер {number} не е намерена</h2>
              <p className="muted">Проверете дали номерът е въведен правилно. Информацията се появява след като пратката бъде приета от Еконт.</p>
              <Link href="/support#contact" className="btn btn-outline">Свържете се с нас</Link>
            </div>
          )}

          {ship && (
            <div className="track-layout">
              <div className="card">
                <div className="ship-head">
                  <div>
                    <span className="muted small">Пратка №</span>
                    <h2>{ship.number}</h2>
                    <p className="ship-status">{ship.status}</p>
                  </div>
                  <span className={`badge ${ship.stage >= 4 ? 'badge-green' : ship.stage === 3 ? 'badge-amber' : ''}`} style={{ fontSize: 14, padding: '6px 12px' }}>
                    {STAGES[ship.stage]}
                  </span>
                </div>

                <div className="progress" aria-label="Етап на доставката">
                  {STAGES.map((s, i) => {
                    const Icon = STAGE_ICONS[i];
                    const cls = i < ship.stage || ship.stage === 4 ? 'done' : i === ship.stage ? 'current' : '';
                    return (
                      <div key={s} className={`progress-step ${cls}`}>
                        <div className="progress-dot">{cls === 'done' ? <Check size={16} /> : <Icon size={15} />}</div>
                        {s}
                      </div>
                    );
                  })}
                </div>

                <h3>История на пратката</h3>
                <ol className="timeline">
                  {events.map((e, i) => (
                    <li key={i}>
                      <span className="t-dot" />
                      <div className="t-time">{shortDate(e.date)} · {e.time}</div>
                      <div className="t-text">{e.text}</div>
                      <div className="t-loc">{e.location}</div>
                    </li>
                  ))}
                </ol>
              </div>

              <aside>
                <div className="card" style={{ marginBottom: 16 }}>
                  <h3>{ship.stage >= 4 ? 'Доставена' : 'Очаквана доставка'}</h3>
                  <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--brand)', margin: '0 0 14px' }}>{fmtDate(ship.expected)}</p>
                  <dl className="kv">
                    <dt>Услуга</dt><dd>{ship.service}</dd>
                    <dt>Тегло</dt><dd>{ship.weight}</dd>
                    <dt>Брой части</dt><dd>{ship.pieces}</dd>
                    <dt>Наложен платеж</dt><dd>{ship.cod}</dd>
                  </dl>
                  <div className="party">
                    <h4>Подател</h4>
                    <p><strong>{ship.sender.name}</strong></p>
                    <p className="muted">{ship.sender.city} · {ship.sender.phone}</p>
                  </div>
                  <div className="party">
                    <h4>Получател</h4>
                    <p><strong>{ship.recipient.name}</strong></p>
                    <p className="muted">{ship.recipient.city}{ship.recipient.address ? `, ${ship.recipient.address}` : ''}</p>
                    <p className="muted">{ship.recipient.phone}</p>
                  </div>
                </div>
                <div className="card">
                  <h3>Действия</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Link href={`/support?shipment=${ship.number}#contact`} className="btn btn-outline"><Bell size={16} /> Промяна на доставката</Link>
                    <Link href="/offices" className="btn btn-outline"><Warehouse size={16} /> Намери офис</Link>
                    <Link href={`/support?shipment=${ship.number}#contact`} className="btn btn-outline"><RotateCcw size={16} /> Заяви рекламация</Link>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
