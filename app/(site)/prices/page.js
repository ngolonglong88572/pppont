import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Calculator from '@/components/Calculator';
import { getData } from '@/lib/store';
import { CITIES } from '@/lib/seed';
import { money } from '@/lib/pricing';

export const metadata = { title: 'Цени и услуги' };

export default async function PricesPage() {
  const p = await getData('pricing');
  const cur = p.currency;
  const weights = [1, 3, 5, 10, 20, 30];
  const priceFor = (base, kg) => base + Math.max(0, Math.ceil(kg - p.includedKg)) * p.perKg;

  return (
    <>
      <PageHero title="Цени и услуги" lead="Прозрачни цени без скрити такси. Изчислете точната цена на вашата пратка или разгледайте пълния ценоразпис." crumbs={[['Цени и услуги']]} />

      <section id="calculator" className="section section-grey">
        <div className="container">
          <Calculator pricing={p} cities={CITIES} />
        </div>
      </section>

      <section id="tariffs" className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Ценоразпис</span>
              <h2>Тарифи за вътрешни пратки</h2>
              <p>Цени в {cur} с включен ДДС. Над {p.includedKg} кг: +{money(p.perKg, cur)} за всеки следващ килограм.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Начин на доставка</th><th>Срок</th>{weights.map((w) => <th key={w} className="num">до {w} кг</th>)}</tr>
              </thead>
              <tbody>
                {p.methods.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.label}</strong></td>
                    <td className="muted">{m.days}</td>
                    {weights.map((w) => <td key={w} className="num">{money(priceFor(m.base, w), cur)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>При доставка в рамките на едно населено място се прилага отстъпка {p.sameCityDiscount}%. Обемното тегло се изчислява по формулата Д × Ш × В / {p.volumetricDivisor}.</p>
        </div>
      </section>

      <section id="extras" className="section section-grey">
        <div className="container two-col">
          <div>
            <span className="eyebrow">Допълнителни услуги</span>
            <h2>Добавете към всяка пратка</h2>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Услуга</th><th className="num">Цена</th></tr></thead>
                <tbody>
                  {p.extras.map((e) => <tr key={e.id}><td>{e.label}</td><td className="num">{money(e.price, cur)}</td></tr>)}
                  <tr><td>Наложен платеж</td><td className="num">{p.codPercent}%, мин. {money(p.codMin, cur)}</td></tr>
                  <tr><td>Обявена стойност</td><td className="num">{p.insurancePercent}% от стойността</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="card">
            <h3>Международни пратки</h3>
            <p className="muted">Цени по зони за колети и документи до 220 държави.</p>
            <div className="table-wrap" style={{ marginBottom: 14 }}>
              <table className="table">
                <thead><tr><th>Зона</th><th className="num">от</th></tr></thead>
                <tbody>{p.zones.map((z) => <tr key={z.id}><td>{z.name.split(' – ')[0]}</td><td className="num">{money(z.base, cur)}</td></tr>)}</tbody>
              </table>
            </div>
            <Link href="/international#zones" className="btn btn-outline">Пълни международни тарифи</Link>
          </div>
        </div>
      </section>
    </>
  );
}
