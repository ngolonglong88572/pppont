import Link from 'next/link';
import { Target, HeartHandshake, Leaf, Award, Users, Truck } from 'lucide-react';
import PageHero from '@/components/PageHero';

export const metadata = { title: 'За нас' };

export default function AboutPage() {
  return (
    <>
      <PageHero title="За Еконт" lead="Български куриерски оператор с национална мрежа, международни партньорства и над 3 500 служители, които всеки ден доставят доверие." crumbs={[['За нас']]} />
      <section className="section">
        <div className="container two-col">
          <div className="prose">
            <span className="eyebrow">Нашата история</span>
            <h2 style={{ marginTop: 0 }}>От един офис в София до национална мрежа</h2>
            <p>Еконт започва дейността си като малка куриерска фирма за документи в София. Днес компанията обслужва над 180 000 пратки дневно чрез мрежа от повече от 600 офиса, 600 автомата за пратки и 9 логистични центъра в цялата страна.</p>
            <p>Инвестираме в автоматизирани сортировъчни линии, електрически превозни средства и дигитални услуги, за да направим изпращането и получаването на пратки максимално лесно — както за хората, така и за бизнеса.</p>
            <p>Чрез партньорствата си с водещи международни превозвачи свързваме България с над 220 държави и територии по света.</p>
          </div>
          <div className="card">
            <h3>Еконт в числа</h3>
            <div className="mini-stats" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="mini-stat"><b>3 500+</b><span>служители</span></div>
              <div className="mini-stat"><b>1 400</b><span>превозни средства</span></div>
              <div className="mini-stat"><b>9</b><span>логистични центъра</span></div>
              <div className="mini-stat"><b>65 млн.</b><span>пратки годишно</span></div>
            </div>
          </div>
        </div>
      </section>
      <section className="section section-grey">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">Ценности</span><h2>Какво ни отличава</h2></div></div>
          <div className="feature-grid">
            {[
              [Target, 'Надеждност', 'Над 98% от пратките се доставят в обявения срок.'],
              [HeartHandshake, 'Грижа за клиента', 'Отговаряме на всяко запитване в рамките на 1 работен ден.'],
              [Leaf, 'Устойчивост', 'Цел: 100% електрически градски доставки до 2030 г.'],
              [Award, 'Качество', 'Сертифицирани процеси по ISO 9001 и ISO 27001.'],
              [Users, 'Хора', 'Обучения и развитие за всички наши служители.'],
              [Truck, 'Иновации', 'Автомати, мобилно приложение и API за бизнеса.'],
            ].map(([Icon, t, d]) => <div key={t} className="card feature-card"><span className="icon-box"><Icon size={20} /></span><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">Развитие</span><h2>Ключови моменти</h2></div></div>
          <div className="timeline-h">
            {[['2009', 'Основаване и първи офис в София'], ['2013', 'Национална мрежа от 200 офиса'], ['2018', 'Нов логистичен център в София'], ['2022', 'Първите автомати за пратки'], ['2026', 'Над 1 200 офиса и автомата']].map(([y, t]) => <div key={y}><b>{y}</b><span>{t}</span></div>)}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 32, flexWrap: 'wrap' }}>
            <Link href="/careers" className="btn btn-primary">Кариери в Еконт</Link>
            <Link href="/news" className="btn btn-outline">Новини</Link>
            <Link href="/network" className="btn btn-outline">Международна мрежа</Link>
          </div>
        </div>
      </section>
    </>
  );
}
