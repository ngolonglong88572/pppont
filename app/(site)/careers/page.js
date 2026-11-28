import { MapPin, Clock, Briefcase } from 'lucide-react';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { JOBS } from '@/lib/content';

export const metadata = { title: 'Кариери' };

export default function CareersPage() {
  return (
    <>
      <PageHero title="Кариери в Еконт" lead="Присъединете се към екип от над 3 500 професионалисти. Предлагаме стабилна работа, обучения и възможности за развитие в цялата страна." crumbs={[['За нас', '/about'], ['Кариери']]} />
      <section className="section">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">Свободни позиции</span><h2>Актуални обяви</h2></div></div>
          <div className="feature-grid">
            {JOBS.map((j) => (
              <div key={j.title} className="card feature-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="icon-box"><Briefcase size={20} /></span>
                <h3>{j.title}</h3>
                <p style={{ flex: 1 }}>{j.desc}</p>
                <div className="muted small" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, margin: '12px 0' }}>
                  <span><MapPin size={13} style={{ verticalAlign: -2 }} /> {j.city}</span>
                  <span><Clock size={13} style={{ verticalAlign: -2 }} /> {j.type}</span>
                </div>
                <a href="#apply" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }}>Кандидатствай</a>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="apply" className="section section-grey">
        <div className="container two-col">
          <div>
            <span className="eyebrow">Кандидатстване</span>
            <h2>Изпратете кандидатура</h2>
            <ul className="checklist">
              <li>Конкурентно възнаграждение и бонуси</li>
              <li>Допълнително здравно осигуряване</li>
              <li>Карта за спорт и отстъпки за пратки</li>
              <li>Платени обучения и вътрешно израстване</li>
            </ul>
          </div>
          <div className="card">
            <ContactForm type="career" fixedType title="Кандидатура" showShipment={false} submitLabel="Изпрати кандидатура"
              extraFields={[{ name: 'position', label: 'Позиция', options: JOBS.map((j) => j.title) }, { name: 'city', label: 'Град', required: true }]} />
          </div>
        </div>
      </section>
    </>
  );
}
