import Link from 'next/link';
import { Globe, FileText, ShieldCheck, Plane, Clock, Banknote, CircleCheck } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { getData } from '@/lib/store';
import { money } from '@/lib/pricing';
import { NETWORK } from '@/lib/content';

export const metadata = { title: 'Международни пратки' };

export default async function InternationalPage() {
  const p = await getData('pricing');
  const cur = p.currency;
  return (
    <>
      <PageHero title="Международни пратки" lead="Изпращайте колети и документи до над 220 държави и територии с проследяване от край до край и експертна помощ при митническото оформяне." crumbs={[['Международни пратки']]}>
        <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
          <Link href="/prices#calculator" className="btn btn-primary">Изчисли цена</Link>
          <a href="#zones" className="btn btn-outline">Тарифи по зони</a>
        </div>
      </PageHero>

      <section className="section">
        <div className="container feature-grid">
          {[
            [Plane, 'Въздушен и наземен транспорт', 'Ежедневни линии до основните европейски хъбове и въздушни връзки до целия свят.'],
            [FileText, 'Митническо оформяне', 'Подготвяме митническите декларации и съдействаме при внос и износ извън ЕС.'],
            [ShieldCheck, 'Застраховка до 5 000 €', 'Обявена стойност за международни пратки с пълно обезщетение при загуба.'],
            [Clock, 'Срокове от 2 работни дни', 'Доставка до съседните държави за 2 – 4 работни дни, до ЕС за 3 – 6.'],
            [Banknote, 'Международен наложен платеж', 'За Гърция и Румъния — със същата лекота като в България.'],
            [Globe, 'Глобална мрежа от партньори', 'Партньорства с водещи международни превозвачи в 220 държави.'],
          ].map(([Icon, t, d]) => (
            <div key={t} className="card feature-card"><span className="icon-box"><Icon size={20} /></span><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section id="zones" className="section section-grey">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">Тарифи</span><h2>Цени по зони</h2><p>Цени в {cur} с ДДС за пратка до 1 кг и за всеки следващ килограм.</p></div></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Зона</th><th>Срок</th><th className="num">До 1 кг</th><th className="num">Всеки следващ кг</th><th className="num">5 кг</th><th className="num">10 кг</th></tr></thead>
              <tbody>
                {p.zones.map((z) => (
                  <tr key={z.id}>
                    <td><strong>{z.name.split(' – ')[0]}</strong><br /><span className="muted small">{z.name.split(' – ')[1]}</span></td>
                    <td>{z.days}</td>
                    <td className="num">{money(z.base, cur)}</td>
                    <td className="num">{money(z.perKg, cur)}</td>
                    <td className="num">{money(z.base + 4 * z.perKg, cur)}</td>
                    <td className="num">{money(z.base + 9 * z.perKg, cur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div>
            <span className="eyebrow">Документи</span>
            <h2>Какво ви е необходимо</h2>
            <ul className="checklist">
              {['Пълен адрес и телефон на получателя на латиница', 'Описание на съдържанието и стойност (за държави извън ЕС)', 'Търговска фактура или проформа фактура за стоки', 'Документ за самоличност на подателя при приемане в офис'].map((t) => (
                <li key={t}><CircleCheck size={18} /> <span>{t}</span></li>
              ))}
            </ul>
            <Link href="/support#faq" className="link-arrow">Често задавани въпроси</Link>
          </div>
          <div className="card">
            <h3>Международна мрежа</h3>
            <ul className="announce-list">
              {NETWORK.map((n) => (
                <li key={n.region}><strong>{n.region}</strong><div className="muted small">{n.countries}</div></li>
              ))}
            </ul>
            <Link href="/network" className="btn btn-outline">Вижте мрежата</Link>
          </div>
        </div>
      </section>
    </>
  );
}
