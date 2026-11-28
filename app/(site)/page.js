import Link from 'next/link';
import {
  Package, Calculator, MapPin, Globe, Briefcase, CircleHelp, Truck, House, Store, Boxes, ArrowRight,
  Banknote, FileText, ShieldCheck, TriangleAlert, PackageOpen, RotateCcw, Newspaper, Megaphone, Leaf,
} from 'lucide-react';
import TrackForm from '@/components/TrackForm';
import { HeroArt, LockerArt, BoxesArt, GlobeArt } from '@/components/Art';
import { getData } from '@/lib/store';
import { fmtDate } from '@/lib/format';
import { money } from '@/lib/pricing';

const QUICK = [
  { icon: Package, title: 'Изпрати пратка', text: 'До адрес, офис или автомат', href: '/send' },
  { icon: Calculator, title: 'Калкулатор', text: 'Цена за секунди', href: '/prices#calculator' },
  { icon: MapPin, title: 'Офиси и автомати', text: 'Над 1 200 локации', href: '/offices' },
  { icon: Globe, title: 'Международни', text: 'Доставка в 220 държави', href: '/international' },
  { icon: Briefcase, title: 'За бизнеса', text: 'Договорни цени и API', href: '/business' },
  { icon: CircleHelp, title: 'Помощ', text: 'Въпроси и рекламации', href: '/support' },
];

const THUMB_ICONS = { 'Съобщение': Megaphone, 'Новини': Newspaper, 'Услуги': Truck, 'Сигурност': ShieldCheck, 'Устойчивост': Leaf, 'Бизнес': Briefcase };

export default async function HomePage() {
  const [settings, news, pricing] = await Promise.all([getData('settings'), getData('news'), getData('pricing')]);
  const latest = [...news].sort((a, b) => (a.date < b.date ? 1 : -1));
  const from = (id) => money(pricing.methods.find((m) => m.id === id)?.base ?? 0, pricing.currency);
  const cur = pricing.currency;

  return (
    <>
      <section className="hero">
        {settings.heroImage ? <div className="hero-bg" style={{ backgroundImage: `url(${settings.heroImage})` }} /> : <HeroArt />}
        <div className="container hero-inner">
          <h1>{settings.heroTitle}</h1>
          <p className="lead">{settings.heroSubtitle}</p>
          <div className="hero-track">
            <h2><Package size={20} /> Проследяване на пратка</h2>
            <TrackForm large />
            <p className="hint">Номерът на пратката е в SMS съобщението, имейла или разписката от офиса. Можете да проследите и международни пратки.</p>
          </div>
          <div className="hero-quick">
            <Link href="/prices#calculator"><Calculator size={16} /> Изчисли цена</Link>
            <Link href="/offices"><MapPin size={16} /> Намери офис</Link>
            <Link href="/send#courier"><Truck size={16} /> Заяви куриер</Link>
            <Link href="/send#cod"><Banknote size={16} /> Наложен платеж</Link>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="services-grid">
          {QUICK.map(({ icon: Icon, title, text, href }) => (
            <Link key={title} href={href} className="service-tile">
              <span className="icon-box"><Icon size={22} /></span>
              <strong>{title}</strong>
              <span>{text}</span>
            </Link>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container promo-grid">
          <Link href="/offices?type=locker" className="promo">
            <div>
              <span className="promo-tag">Ново</span>
              <h3>Автомати Еконт – вземете пратката си 24/7</h3>
              <p>Над 600 автомата в търговски центрове, бензиностанции и квартали. Плащане с карта на място.</p>
              <span className="btn btn-white btn-sm">Намерете автомат <ArrowRight size={14} /></span>
            </div>
            <LockerArt />
          </Link>
          <Link href="/business#pricing" className="promo light">
            <div>
              <span className="promo-tag">Бизнес</span>
              <h3>До 30% отстъпка с бизнес профил</h3>
              <p>Договорни цени, ежедневен превод на наложените платежи и личен акаунт мениджър.</p>
              <span className="btn btn-primary btn-sm">Регистрирайте се <ArrowRight size={14} /></span>
            </div>
            <BoxesArt />
          </Link>
          <Link href="/international" className="promo promo-wide">
            <div>
              <span className="promo-tag">Международни пратки</span>
              <h3>Изпращайте до Европа от {money(pricing.zones[0]?.base ?? 0, cur)}</h3>
              <p>Доставка до 220 държави с проследяване от край до край и съдействие при митническо оформяне.</p>
              <span className="btn btn-white btn-sm">Вижте тарифите <ArrowRight size={14} /></span>
            </div>
            <GlobeArt />
          </Link>
        </div>
      </section>

      <section className="section section-grey">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Услуги за доставка</span>
              <h2>Изберете как да изпратите или получите</h2>
              <p>Всички цени са с включен ДДС за пратка до {pricing.includedKg} кг.</p>
            </div>
            <Link href="/prices" className="link-arrow">Всички цени и услуги <ArrowRight size={16} /></Link>
          </div>
          <div className="delivery-grid">
            {[
              { icon: House, title: 'Доставка до адрес', text: 'Куриерът доставя до вратата на получателя в удобен за него час. SMS известие с прогнозен час.', price: from('office_address'), time: 'Следващ работен ден', href: '/send#home' },
              { icon: Store, title: 'От офис до офис', text: 'Най-изгодният вариант. Оставете пратката в офис, получателят я взима от избран офис.', price: from('office_office'), time: 'Следващ работен ден', href: '/send#office' },
              { icon: Boxes, title: 'До автомат', text: 'Получаване 24/7 с код от SMS. Плащане на наложен платеж с карта директно на автомата.', price: from('office_locker'), time: 'Следващ работен ден', href: '/send#lockers' },
              { icon: Globe, title: 'Международна доставка', text: 'Колети и документи до Европа и света. Помощ с митническите документи.', price: money(pricing.zones[0]?.base ?? 0, cur), time: '2 – 9 работни дни', href: '/international' },
            ].map(({ icon: Icon, title, text, price, time, href }) => (
              <Link key={title} href={href} className="card card-hover delivery-card" style={{ color: 'inherit' }}>
                <span className="icon-box"><Icon size={22} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <div className="delivery-meta"><span className="muted">{time}</span><span>от <b>{price}</b></span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container stats-grid">
          <div><strong>1 200+</strong><span>офиса и автомата за пратки</span></div>
          <div><strong>180 000</strong><span>пратки дневно</span></div>
          <div><strong>98,7%</strong><span>доставени в срок</span></div>
          <div><strong>220</strong><span>държави по света</span></div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Новини и съобщения</span>
              <h2>Актуално от Еконт</h2>
            </div>
            <Link href="/news" className="link-arrow">Всички новини <ArrowRight size={16} /></Link>
          </div>
          <div className="news-layout">
            <div className="news-grid">
              {latest.slice(0, 3).map((n, i) => {
                const Icon = THUMB_ICONS[n.category] || Newspaper;
                return (
                  <Link key={n.id} href={`/news/${n.slug}`} className="card card-hover news-card">
                    <div className={`news-thumb ${['', 'alt', 'light'][i % 3]}`}><Icon size={40} /></div>
                    <div className="news-body">
                      <div><span className="badge">{n.category}</span></div>
                      <h3>{n.title}</h3>
                      <p>{n.excerpt}</p>
                      <span className="news-date">{fmtDate(n.date)}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
            <aside className="card">
              <h3>Важни съобщения</h3>
              <ul className="announce-list">
                {latest.slice(3, 7).map((n) => (
                  <li key={n.id}>
                    <span className="news-date">{fmtDate(n.date)} · {n.category}</span>
                    <Link href={`/news/${n.slug}`}>{n.title}</Link>
                  </li>
                ))}
                <li>
                  <span className="news-date">Сигурност</span>
                  <Link href="/legal/fraud-awareness">Как да разпознаем фалшиви SMS съобщения от името на куриер</Link>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <section className="section section-grey">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Полезна информация</span>
              <h2>Ресурси за клиенти</h2>
            </div>
            <Link href="/support" className="link-arrow">Клиентско обслужване <ArrowRight size={16} /></Link>
          </div>
          <div className="resources-grid">
            {[
              { icon: CircleHelp, t: 'Често задавани въпроси', d: 'Отговори за доставка, плащане и рекламации', href: '/support#faq' },
              { icon: FileText, t: 'Общи условия', d: 'Условия за приемане и доставка на пратки', href: '/legal/terms' },
              { icon: RotateCcw, t: 'Рекламации', d: 'Подайте рекламация онлайн за повредена пратка', href: '/support#contact' },
              { icon: PackageOpen, t: 'Как да опаковам пратката', d: 'Съвети за сигурно опаковане и обемно тегло', href: '/send#documents' },
              { icon: TriangleAlert, t: 'Осведоменост за измами', d: 'Как да разпознаете фалшиви съобщения', href: '/legal/fraud-awareness' },
              { icon: ShieldCheck, t: 'Сигурност на пратките', d: 'Обявена стойност и защита на пратките', href: '/legal/shipment-security' },
            ].map(({ icon: Icon, t, d, href }) => (
              <Link key={t} href={href} className="card card-hover resource">
                <span className="icon-box"><Icon size={20} /></span>
                <span><strong>{t}</strong><span>{d}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
