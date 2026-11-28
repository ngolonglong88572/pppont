import PageHero from '@/components/PageHero';
import OfficeFinder from '@/components/OfficeFinder';
import { getData } from '@/lib/store';
import { Info } from 'lucide-react';

export const metadata = { title: 'Офиси и автомати' };

export default async function OfficesPage({ searchParams }) {
  const sp = await searchParams;
  const offices = await getData('offices');
  const initialType = ['office', 'locker'].includes(sp?.type) ? sp.type : 'all';
  const byCity = offices.filter((o) => o.type === 'office');

  return (
    <>
      <PageHero title="Офиси и автомати за пратки" lead="Намерете най-близкия офис или автомат Еконт по град, адрес или услуга. Вижте работното време и наличните услуги." crumbs={[['Офиси']]} />
      <section className="section">
        <div className="container">
          <div className="demo-note"><Info size={16} /><span>Демонстрационни локации — списъкът се управлява от админ панела. Картата използва OpenStreetMap.</span></div>
          <OfficeFinder offices={offices} initialType={initialType} />
        </div>
      </section>
      <section id="hours" className="section section-grey">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">Работно време</span><h2>Работно време на офисите</h2><p>Автоматите за пратки работят 24 часа, 7 дни в седмицата.</p></div></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Офис</th><th>Адрес</th><th>Пон – Пет</th><th>Събота</th><th>Неделя</th><th>Телефон</th></tr></thead>
              <tbody>
                {byCity.map((o) => (
                  <tr key={o.id}><td><strong>{o.name}</strong></td><td>{o.address}</td><td>{o.hours.weekdays}</td><td>{o.hours.saturday}</td><td>{o.hours.sunday}</td><td className="muted">{o.phone}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
