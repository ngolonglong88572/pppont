import Link from 'next/link';
import { CircleCheck, ArrowRight, House, Store, Banknote, Boxes, FileText, Globe, Truck, Package } from 'lucide-react';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { LockerArt, BoxesArt, GlobeArt } from '@/components/Art';
import { getData } from '@/lib/store';
import { CITIES } from '@/lib/seed';
import { money } from '@/lib/pricing';

export const metadata = { title: 'Изпрати пратка' };

function Check({ children }) {
  return <li><CircleCheck size={18} /> <span>{children}</span></li>;
}

export default async function SendPage() {
  const p = await getData('pricing');
  const m = (id) => money(p.methods.find((x) => x.id === id)?.base ?? 0, p.currency);

  return (
    <>
      <PageHero title="Изпрати пратка" lead="Изпращайте документи, колети и палети до всяка точка на България и до 220 държави по света — от офис, автомат или директно от вашия адрес." crumbs={[['Изпрати пратка']]} />

      <nav className="subnav" aria-label="Секции">
        <div className="container">
          {[['domestic', 'Вътрешни пратки'], ['home', 'До адрес'], ['office', 'От офис до офис'], ['cod', 'Наложен платеж'], ['lockers', 'Автомати'], ['documents', 'Документи и колети'], ['international', 'Международни'], ['courier', 'Заяви куриер']].map(([id, l]) => (
            <a key={id} href={`#${id}`}>{l}</a>
          ))}
        </div>
      </nav>

      <div className="container">
        <section id="domestic" className="feature-block">
          <div>
            <span className="eyebrow">Вътрешни пратки</span>
            <h2>Доставка в цяла България на следващия работен ден</h2>
            <p className="lead">Покриваме всички 265 общини в страната. Изберете откъде да изпратите и къде да бъде получена пратката — ние се грижим за останалото.</p>
            <ul className="checklist">
              <Check>Доставка до адрес, офис или автомат за пратки</Check>
              <Check>Проследяване в реално време и SMS известия</Check>
              <Check>Пратки до 50 кг, палети до 1 000 кг</Check>
              <Check>Доставка в същия ден в рамките на областните градове</Check>
            </ul>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/prices#calculator" className="btn btn-primary">Изчисли цена</Link>
              <a href="#courier" className="btn btn-outline">Заяви куриер</a>
            </div>
          </div>
          <div className="fb-visual">
            <h3>Как работи</h3>
            <ol className="steps">
              <li><div><strong>Подгответе пратката</strong><span>Опаковайте съдържанието в здрав кашон или плик.</span></div></li>
              <li><div><strong>Предайте я</strong><span>В офис, автомат или на куриер, който идва до вас.</span></div></li>
              <li><div><strong>Проследете</strong><span>Следете пратката онлайн с номера на товарителницата.</span></div></li>
              <li><div><strong>Доставено</strong><span>Получателят получава пратката на следващия работен ден.</span></div></li>
            </ol>
          </div>
        </section>

        <section id="home" className="feature-block rev">
          <div>
            <span className="eyebrow"><House size={14} style={{ verticalAlign: -2 }} /> Доставка до адрес</span>
            <h2>До вратата на получателя</h2>
            <p className="lead">Куриерът доставя пратката до посочения адрес — вкъщи или в офиса. Получателят получава SMS с прогнозен часови диапазон.</p>
            <ul className="checklist">
              <Check>Прогнозен час на доставка с точност до 2 часа</Check>
              <Check>Възможност за пренасочване към офис или друг адрес</Check>
              <Check>Плащане в брой или с карта при куриера</Check>
              <Check>Доставка в събота и експресна доставка до 12:00</Check>
            </ul>
            <p><strong>Цена от {m('office_address')}</strong> <span className="muted">за пратка до {p.includedKg} кг от офис до адрес</span></p>
          </div>
          <div className="fb-visual">
            <div className="mini-stats">
              <div className="mini-stat"><b>1 ден</b><span>срок за доставка</span></div>
              <div className="mini-stat"><b>2 опита</b><span>за доставка без доплащане</span></div>
              <div className="mini-stat"><b>7 дни</b><span>безплатно съхранение в офис</span></div>
            </div>
          </div>
        </section>

        <section id="office" className="feature-block">
          <div>
            <span className="eyebrow"><Store size={14} style={{ verticalAlign: -2 }} /> От офис до офис</span>
            <h2>Най-изгодният начин за изпращане</h2>
            <p className="lead">Оставете пратката в най-близкия офис Еконт, а получателят я взема от избран от него офис в удобно време.</p>
            <ul className="checklist">
              <Check>Над 600 офиса в цялата страна, много от тях с работно време и в неделя</Check>
              <Check>Съхранение до 7 работни дни без допълнително заплащане</Check>
              <Check>Безплатни опаковки за документи</Check>
            </ul>
            <p><strong>Цена от {m('office_office')}</strong> <span className="muted">за пратка до {p.includedKg} кг</span></p>
            <Link href="/offices" className="link-arrow">Намерете най-близкия офис <ArrowRight size={16} /></Link>
          </div>
          <div className="fb-visual" style={{ background: 'var(--brand)' }}><BoxesArt /></div>
        </section>

        <section id="cod" className="feature-block rev">
          <div>
            <span className="eyebrow"><Banknote size={14} style={{ verticalAlign: -2 }} /> Наложен платеж</span>
            <h2>Получателят плаща при доставка</h2>
            <p className="lead">Идеалното решение за онлайн търговци и частни продажби. Сумата се събира от получателя и се превежда на вас.</p>
            <ul className="checklist">
              <Check>Превод по банкова сметка на следващия работен ден</Check>
              <Check>Такса {p.codPercent}% от сумата, минимум {money(p.codMin, p.currency)}</Check>
              <Check>Възможност за „Преглед преди плащане“ и „Тест преди плащане“</Check>
              <Check>Справки за изплатените суми в бизнес профила</Check>
            </ul>
          </div>
          <div className="fb-visual">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Сума на наложения платеж</th><th className="num">Такса</th></tr></thead>
                <tbody>
                  {[20, 50, 100, 250, 500].map((v) => (
                    <tr key={v}><td>{money(v, p.currency)}</td><td className="num">{money(Math.max(p.codMin, (v * p.codPercent) / 100), p.currency)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="lockers" className="feature-block">
          <div>
            <span className="eyebrow"><Boxes size={14} style={{ verticalAlign: -2 }} /> Автомати за пратки</span>
            <h2>Изпращане и получаване 24/7</h2>
            <p className="lead">Автоматите Еконт са разположени в търговски центрове, бензиностанции и жилищни квартали. Без чакане на опашка.</p>
            <ul className="checklist">
              <Check>Отключване с код от SMS или от мобилното приложение</Check>
              <Check>Плащане на наложен платеж с банкова карта</Check>
              <Check>Пратки до 20 кг с размери до 60 × 40 × 40 см</Check>
              <Check>Срок за получаване — 3 дни</Check>
            </ul>
            <p><strong>Цена от {m('office_locker')}</strong></p>
            <Link href="/offices?type=locker" className="link-arrow">Карта на автоматите <ArrowRight size={16} /></Link>
          </div>
          <div className="fb-visual" style={{ background: 'var(--brand)' }}><LockerArt /></div>
        </section>

        <section id="documents" className="feature-block rev">
          <div>
            <span className="eyebrow"><FileText size={14} style={{ verticalAlign: -2 }} /> Документи и колети</span>
            <h2>Правилният размер за всяка пратка</h2>
            <p className="lead">Цената се изчислява по реалното или обемното тегло — по-голямото от двете. Обемно тегло = Д × Ш × В (см) / {p.volumetricDivisor}.</p>
            <ul className="checklist">
              <Check>Използвайте здрав кашон и запълнете празните пространства</Check>
              <Check>Чупливите предмети опаковайте поотделно и заявете „Чупливо“</Check>
              <Check>Премахнете стари етикети от опаковката</Check>
              <Check>Не изпращайте забранени предмети — вижте Общите условия</Check>
            </ul>
          </div>
          <div className="fb-visual">
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Вид</th><th>Размери</th><th className="num">До тегло</th></tr></thead>
                <tbody>
                  <tr><td>Плик за документи</td><td>35 × 25 см</td><td className="num">0,5 кг</td></tr>
                  <tr><td>Малък колет (S)</td><td>30 × 20 × 15 см</td><td className="num">2 кг</td></tr>
                  <tr><td>Среден колет (M)</td><td>40 × 30 × 25 см</td><td className="num">10 кг</td></tr>
                  <tr><td>Голям колет (L)</td><td>60 × 40 × 40 см</td><td className="num">20 кг</td></tr>
                  <tr><td>Извънгабаритен</td><td>до 120 × 80 × 80 см</td><td className="num">50 кг</td></tr>
                  <tr><td>Палет</td><td>120 × 80 × 180 см</td><td className="num">1 000 кг</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="international" className="feature-block">
          <div>
            <span className="eyebrow"><Globe size={14} style={{ verticalAlign: -2 }} /> Международни пратки</span>
            <h2>До 220 държави по света</h2>
            <p className="lead">Изпращайте колети и документи до Европа и света с проследяване от край до край. Съдействаме за митническите документи.</p>
            <ul className="checklist">
              <Check>Доставка в ЕС за 2 – 6 работни дни</Check>
              <Check>Митническо оформяне за държави извън ЕС</Check>
              <Check>Международен наложен платеж за Гърция и Румъния</Check>
            </ul>
            <Link href="/international" className="btn btn-primary">Международни тарифи</Link>
          </div>
          <div className="fb-visual" style={{ background: 'var(--brand)' }}><GlobeArt /></div>
        </section>

        <section id="courier" className="feature-block" style={{ alignItems: 'start' }}>
          <div>
            <span className="eyebrow"><Truck size={14} style={{ verticalAlign: -2 }} /> Заяви куриер</span>
            <h2>Ще вземем пратката от вашия адрес</h2>
            <p className="lead">Заявките, подадени до 14:00 часа, се изпълняват в същия работен ден. Куриерът ще ви се обади преди пристигане.</p>
            <ul className="checklist">
              <Check>Безплатно взимане при изпращане до адрес</Check>
              <Check>Куриерът носи товарителница — не е нужен принтер</Check>
              <Check>Плащане от подателя или от получателя</Check>
            </ul>
            <div className="demo-note"><Package size={16} /><span>Заявките от формата се получават в админ панела (раздел „Съобщения“).</span></div>
          </div>
          <div className="card">
            <ContactForm
              type="courier"
              fixedType
              title="Заявка за куриер"
              showShipment={false}
              submitLabel="Заяви куриер"
              extraFields={[
                { name: 'city', label: 'Населено място', required: true, options: CITIES },
                { name: 'address', label: 'Адрес за взимане', required: true, placeholder: 'ул., №, вход, етаж' },
                { name: 'date', label: 'Дата', type: 'date', required: true },
                { name: 'pieces', label: 'Брой пакети и общо тегло', placeholder: 'напр. 2 бр., 5 кг' },
              ]}
            />
          </div>
        </section>
      </div>
    </>
  );
}
