import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { getData } from '@/lib/store';
import { fmtDate } from '@/lib/format';

export const metadata = { title: 'Новини' };

export default async function NewsPage() {
  const news = [...(await getData('news'))].sort((a, b) => (a.date < b.date ? 1 : -1));
  return (
    <>
      <PageHero title="Новини и съобщения" lead="Актуална информация за услугите, работното време и развитието на Еконт." crumbs={[['За нас', '/about'], ['Новини']]} />
      <section className="section">
        <div className="container">
          <div className="news-grid">
            {news.map((n, i) => (
              <Link key={n.id} href={`/news/${n.slug}`} className="card card-hover news-card">
                <div className="news-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="badge">{n.category}</span><span className="news-date">{fmtDate(n.date)}</span></div>
                  <h3>{n.title}</h3>
                  <p>{n.excerpt}</p>
                  <span className="link-arrow">Прочетете →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
