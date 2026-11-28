import Link from 'next/link';
import { ChevronRight, Building2, Boxes, BadgePercent, Plug, RotateCcw, Briefcase, CircleCheck, Warehouse, Route, FileText, Users, Zap, Receipt, Headphones, ChartColumn } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import { getData } from '@/lib/store';

export const metadata = { title: 'За бизнеса' };

function Li({ children }) {
  return <li><CircleCheck size={18} /> <span>{children}</span></li>;
}

export default async function BusinessPage() {
  const settings = await getData('settings');
  return (
    <>
      <section className="biz-hero">
        <div className="container biz-hero-grid">
          <div>
            <nav className="breadcrumbs"><Link href="/">Начало</Link><span><ChevronRight size={14} /> За бизнеса</span></nav>
            <h1 style={{ marginTop: 10 }}>Логистика, която расте заедно с вашия бизнес</h1>
            <p className="lead">От онлайн магазини с 10 пратки на ден до производители с хиляди палети месечно — Еконт предлага договорни цени, интеграции и личен акаунт мениджър.</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a href="#account" className="btn btn-white">Регистрирайте бизнес профил</a>
              <a href={`mailto:${settings.businessEmail}`} className="btn btn-ghost-white">{settings.businessEmail}</a>
            </div>
          </div>
          <div className="mini-stats">
            <div className="mini-stat"><b>12 000+</b><span>бизнес клиенти</span></div>
            <div className="mini-stat"><b>до 30%</b><span>отстъпка</span></div>
            <div className="mini-stat"><b>24 ч</b><span>превод на наложен платеж</span></div>
          </div>
        </div>
      </section>

      <nav className="subnav" aria-label="Секции">
        <div className="container">
          {[['corporate', 'Корпоративни решения'], ['bulk', 'Масови пратки'], ['pricing', 'Договорни цени'], ['integrations', 'E-commerce интеграции'], ['returns', 'Връщания'], ['account', 'Бизнес профил']].map(([id, l]) => <a key={id} href={`#${id}`}>{l}</a>)}
        </div>
      </nav>

      <section id="corporate" className="section">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">Корпоративни решения</span><h2>Логистика по поръчка</h2><p>Решения, проектирани според процесите и обемите на вашата компания.</p></div></div>
          <div className="feature-grid">
            {[
              [Warehouse, 'Складиране и фулфилмънт', 'Съхранение, комплектоване и опаковане на поръчки в нашите логистични центрове.'],
              [Route, 'Специализирани линии', 'Ежедневни директни курсове между вашите обекти, складове и магазини.'],
              [Building2, 'Вътрешнофирмена поща', 'Обслужване на документооборота между клонове и централен офис.'],
              [Boxes, 'Палетни превози', 'Доставка на палети и тежки товари до 1 000 кг в цялата страна.'],
              [FileText, 'Обратни документи', 'Връщане на подписани договори, фактури и протоколи до подателя.'],
              [Headphones, 'Личен акаунт мениджър', 'Един контакт за всички въпроси, оферти и справки.'],
            ].map(([Icon, t, d]) => <div key={t} className="card feature-card"><span className="icon-box"><Icon size={20} /></span><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section id="bulk" className="section section-grey">
        <div className="container feature-block" style={{ padding: 0, border: 0 }}>
          <div>
            <span className="eyebrow">Масови пратки</span>
            <h2>Стотици товарителници с няколко клика</h2>
            <p className="lead">Импортирайте пратките от Excel/CSV файл или ги създавайте автоматично чрез API. Куриерът идва за всички наведнъж.</p>
            <ul className="checklist">
              <Li>Импорт от CSV/XLSX с проверка на адресите</Li>
              <Li>Масово отпечатване на етикети и товарителници</Li>
              <Li>Ежедневно планирано взимане от вашия склад</Li>
              <Li>Справки и отчети за доставените пратки</Li>
            </ul>
          </div>
          <div className="fb-visual" style={{ background: '#fff' }}>
            <ol className="steps">
              <li><div><strong>Качете файл или изпратете през API</strong><span>Поддържаме CSV, XLSX и JSON.</span></div></li>
              <li><div><strong>Проверка и потвърждение</strong><span>Системата валидира адресите и телефоните.</span></div></li>
              <li><div><strong>Отпечатайте етикетите</strong><span>PDF формат за стандартни принтери и етикетни принтери.</span></div></li>
              <li><div><strong>Предайте на куриера</strong><span>Пратките тръгват още същия ден.</span></div></li>
            </ol>
          </div>
        </div>
      </section>

      <section id="pricing" className="section">
        <div className="container">
          <div className="section-head"><div><span className="eyebrow">Договорни цени</span><h2>Плащате по-малко, колкото повече изпращате</h2><p>Индивидуални цени според месечния обем, вида на пратките и маршрутите.</p></div></div>
          <div className="pricing-tiers">
            {[
              { n: 'Старт', d: 'до 100 пратки/месец', p: '−10%', f: ['Бизнес профил и API', 'Превод на НП до 2 работни дни', 'Имейл поддръжка'] },
              { n: 'Бизнес', d: '100 – 1 000 пратки/месец', p: '−20%', f: ['Всичко от „Старт“', 'Превод на НП до 24 часа', 'Личен акаунт мениджър', 'Безплатно взимане от адрес'], featured: true },
              { n: 'Корпоративен', d: 'над 1 000 пратки/месец', p: 'до −30%', f: ['Всичко от „Бизнес“', 'Индивидуални SLA', 'Специализирани линии', 'Фулфилмънт услуги'] },
            ].map((t) => (
              <div key={t.n} className={`card tier ${t.featured ? 'featured' : ''}`}>
                {t.featured && <span className="badge" style={{ width: 'fit-content' }}>Най-избиран</span>}
                <h3 style={{ marginTop: 8 }}>{t.n}</h3>
                <span className="muted small">{t.d}</span>
                <div className="price">{t.p}</div>
                <span className="muted small">спрямо стандартния ценоразпис</span>
                <ul className="checklist" style={{ marginTop: 14 }}>{t.f.map((x) => <Li key={x}>{x}</Li>)}</ul>
                <a href="#account" className={`btn ${t.featured ? 'btn-primary' : 'btn-outline'}`}>Поискайте оферта</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="integrations" className="section section-grey">
        <div className="container two-col">
          <div>
            <span className="eyebrow">E-commerce интеграции</span>
            <h2>Свържете онлайн магазина си за минути</h2>
            <p className="muted" style={{ fontSize: 16 }}>Официални модули за водещите платформи и REST API за собствени системи. Автоматично изчисляване на доставката в количката, избор на офис от карта и проследяване.</p>
            <div className="logos-row" style={{ margin: '18px 0' }}>
              {['WooCommerce', 'Shopify', 'OpenCart', 'Magento', 'PrestaShop', 'CloudCart', 'REST API'].map((l) => <span key={l}>{l}</span>)}
            </div>
            <ul className="checklist">
              <Li>Автоматично създаване на товарителници при нова поръчка</Li>
              <Li>Синхронизиране на статуса на поръчката с доставката</Li>
              <Li>Webhook известия при промяна на статуса</Li>
            </ul>
          </div>
          <div>
            <div className="code">{`POST /api/v1/shipments
Authorization: Bearer <API_KEY>

{
  "service": "office_address",
  "sender":    { "office": "sof-mladost" },
  "recipient": {
    "name": "Иван Петров",
    "phone": "+359888000000",
    "city": "Варна",
    "address": "ж.к. Чайка, бл. 18"
  },
  "weight": 2.4,
  "cod": 64.90,
  "options": ["review", "sms"]
}`}</div>
            <p className="muted small" style={{ marginTop: 8 }}>Примерна заявка. Документацията и тестов API ключ се предоставят след регистрация на бизнес профил.</p>
          </div>
        </div>
      </section>

      <section id="returns" className="section">
        <div className="container feature-block" style={{ padding: 0, border: 0 }}>
          <div className="fb-visual">
            <div className="mini-stats">
              <div className="mini-stat"><b>1 клик</b><span>връщане за клиента</span></div>
              <div className="mini-stat"><b>600+</b><span>автомата за връщане</span></div>
              <div className="mini-stat"><b>0 €</b><span>за клиента, по избор</span></div>
            </div>
          </div>
          <div>
            <span className="eyebrow">Управление на връщания</span>
            <h2>Лесни връщания — по-доволни клиенти</h2>
            <p className="lead">Предложете на клиентите си удобно връщане на стоки през офис, автомат или куриер, без да печатат етикети.</p>
            <ul className="checklist">
              <Li>Портал за връщания с вашето лого</Li>
              <Li>Код за връщане вместо етикет</Li>
              <Li>Отчет за причините за връщане</Li>
              <Li>Обратна пратка при отказ — автоматично</Li>
            </ul>
          </div>
        </div>
      </section>

      <section id="account" className="section section-grey">
        <div className="container two-col">
          <div>
            <span className="eyebrow">Бизнес профил</span>
            <h2>Предимства на бизнес профила</h2>
            <div className="feature-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 16 }}>
              {[
                [BadgePercent, 'Договорни цени', 'Отстъпки до 30% според обема.'],
                [Zap, 'Бърз наложен платеж', 'Превод до 24 часа по сметка.'],
                [ChartColumn, 'Справки и отчети', 'Пълна история и експорт в Excel.'],
                [Plug, 'API и модули', 'Интеграция с вашия магазин.'],
                [Receipt, 'Месечна фактура', 'Едно плащане за всички пратки.'],
                [Users, 'Много потребители', 'Достъп за целия ви екип.'],
              ].map(([Icon, t, d]) => <div key={t} className="card feature-card" style={{ padding: 18 }}><span className="icon-box"><Icon size={18} /></span><h3 style={{ fontSize: 15 }}>{t}</h3><p>{d}</p></div>)}
            </div>
          </div>
          <div className="card">
            <ContactForm
              type="business"
              fixedType
              title="Заявка за бизнес профил"
              showShipment={false}
              submitLabel="Изпрати заявка"
              extraFields={[
                { name: 'company', label: 'Фирма', required: true },
                { name: 'eik', label: 'ЕИК / БУЛСТАТ', required: true },
                { name: 'volume', label: 'Пратки на месец', options: ['до 100', '100 – 500', '500 – 1 000', 'над 1 000'] },
                { name: 'platform', label: 'Платформа', options: ['Нямам онлайн магазин', 'WooCommerce', 'Shopify', 'OpenCart', 'Друга / API'] },
              ]}
            />
          </div>
        </div>
      </section>
    </>
  );
}
