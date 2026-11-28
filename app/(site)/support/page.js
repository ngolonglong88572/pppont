import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, FileText, ShieldCheck, TriangleAlert, Scale, Cookie, Lock } from 'lucide-react';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { getData } from '@/lib/store';
import { FAQ } from '@/lib/content';

export const metadata = { title: 'Клиентско обслужване' };

export default async function SupportPage({ searchParams }) {
  const sp = await searchParams;
  const s = await getData('settings');
  return (
    <>
      <PageHero title="Клиентско обслужване" lead="Отговори на най-честите въпроси, контакти и онлайн форма за запитвания, рекламации и жалби." crumbs={[['Клиентско обслужване']]} />

      <section className="section-sm section">
        <div className="container support-grid">
          <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="card card-hover" style={{ color: 'inherit' }}>
            <span className="icon-box"><Phone size={20} /></span>
            <h3 style={{ marginTop: 12 }}>{s.phone}</h3>
            <p className="muted small" style={{ margin: 0 }}>Телефон за клиенти, {s.phoneNote}</p>
          </a>
          <a href={`mailto:${s.email}`} className="card card-hover" style={{ color: 'inherit' }}>
            <span className="icon-box"><Mail size={20} /></span>
            <h3 style={{ marginTop: 12 }}>{s.email}</h3>
            <p className="muted small" style={{ margin: 0 }}>Отговор до 1 работен ден</p>
          </a>
          <div className="card">
            <span className="icon-box"><Clock size={20} /></span>
            <h3 style={{ marginTop: 12 }}>Работно време</h3>
            <p className="muted small" style={{ margin: 0 }}>{s.supportHours}</p>
          </div>
          <div className="card">
            <span className="icon-box"><MapPin size={20} /></span>
            <h3 style={{ marginTop: 12 }}>Централен офис</h3>
            <p className="muted small" style={{ margin: 0 }}>{s.address}</p>
          </div>
        </div>
      </section>

      <section id="faq" className="section section-grey">
        <div className="container two-col">
          <div>
            <span className="eyebrow">ЧЗВ</span>
            <h2>Често задавани въпроси</h2>
            {FAQ.map((g) => (
              <div className="faq-group" key={g.group}>
                <h3>{g.group}</h3>
                {g.items.map(([q, a]) => (
                  <details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>
                ))}
              </div>
            ))}
          </div>
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <h3>Полезни документи и политики</h3>
              <ul className="doc-list">
                {[
                  [FileText, 'Общи условия', '/legal/terms'],
                  [Lock, 'Съобщение за поверителност', '/legal/privacy'],
                  [ShieldCheck, 'Защита на личните данни', '/legal/data-protection'],
                  [Cookie, 'Политика за бисквитки', '/legal/cookies'],
                  [TriangleAlert, 'Осведоменост относно измамите', '/legal/fraud-awareness'],
                  [Scale, 'Решаване на спорове', '/legal/disputes'],
                  [FileText, 'Ценоразпис', '/prices#tariffs'],
                ].map(([Icon, t, href]) => <li key={t}><Link href={href}><Icon size={18} /> {t}</Link></li>)}
              </ul>
            </div>
            <div className="card">
              <h3>Получихте подозрително съобщение?</h3>
              <p className="muted">Еконт никога не изисква плащане чрез линк в SMS.</p>
              <Link href="/legal/report-fraud" className="btn btn-outline">Съобщете за измама</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="section">
        <div className="container two-col">
          <div className="card">
            <ContactForm type="contact" title="Свържете се с нас" defaultShipment={sp?.shipment || ''} />
          </div>
          <div>
            <span className="eyebrow">Запитвания и рекламации</span>
            <h2>Как да подадете рекламация</h2>
            <ol className="steps">
              <li><div><strong>Изберете „Рекламация“</strong><span>в типа на запитването във формата.</span></div></li>
              <li><div><strong>Посочете номера на пратката</strong><span>и опишете проблема възможно най-подробно.</span></div></li>
              <li><div><strong>Запазете опаковката</strong><span>при повреда — тя може да бъде необходима за огледа.</span></div></li>
              <li><div><strong>Отговор до 30 дни</strong><span>Ще се свържем с вас по имейл и телефон.</span></div></li>
            </ol>
            <p className="muted small">Рекламации се приемат до 14 дни след доставката. Жалбите се разглеждат от отдел „Качество“.</p>
          </div>
        </div>
      </section>
    </>
  );
}
