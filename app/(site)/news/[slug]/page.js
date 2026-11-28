import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import { getData } from '@/lib/store';
import { fmtDate } from '@/lib/format';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const n = (await getData('news')).find((x) => x.slug === slug);
  return { title: n ? n.title : 'Новини' };
}

export default async function NewsArticle({ params }) {
  const { slug } = await params;
  const news = await getData('news');
  const n = news.find((x) => x.slug === slug);
  if (!n) notFound();
  const others = news.filter((x) => x.slug !== slug).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 4);
  return (
    <>
      <PageHero title={n.title} crumbs={[['Новини', '/news'], [n.category]]}>
        <p className="muted" style={{ margin: 0 }}><span className="badge">{n.category}</span> &nbsp;{fmtDate(n.date)}</p>
      </PageHero>
      <section className="section">
        <div className="container two-col">
          <article className="prose">
            <p style={{ fontSize: 18, fontWeight: 500, color: 'var(--text)' }}>{n.excerpt}</p>
            {String(n.body || '').split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
            <Link href="/news" className="btn btn-outline" style={{ marginTop: 12 }}>← Всички новини</Link>
          </article>
          <aside className="card">
            <h3>Още новини</h3>
            <ul className="announce-list">
              {others.map((o) => <li key={o.id}><span className="news-date">{fmtDate(o.date)}</span><Link href={`/news/${o.slug}`}>{o.title}</Link></li>)}
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
