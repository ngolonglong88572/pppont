import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import { LEGAL } from '@/lib/content';

export function generateStaticParams() {
  return Object.keys(LEGAL).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: LEGAL[slug]?.title || 'Правна информация' };
}

export default async function LegalPage({ params }) {
  const { slug } = await params;
  const page = LEGAL[slug];
  if (!page) notFound();
  return (
    <>
      <PageHero title={page.title} lead={page.intro} crumbs={[['Правна информация', '/legal/legal'], [page.title]]} />
      <section className="section">
        <div className="container legal-layout">
          <nav className="legal-nav" aria-label="Правни страници">
            {Object.entries(LEGAL).map(([k, v]) => (
              <Link key={k} href={`/legal/${k}`} className={k === slug ? 'active' : ''}>{v.title}</Link>
            ))}
          </nav>
          <article className="prose">
            {page.sections.map(([h, t], i) => (
              <div key={h}>
                <h2>{i + 1}. {h}</h2>
                <p>{t}</p>
              </div>
            ))}
            {page.form === 'fraud' && (
              <div className="card" style={{ marginTop: 24 }}>
                <ContactForm type="fraud" fixedType title="Сигнал за измама" showShipment={false} submitLabel="Изпрати сигнала"
                  extraFields={[{ name: 'channel', label: 'Как получихте съобщението', options: ['SMS', 'Имейл', 'Телефонно обаждане', 'Социални мрежи', 'Друго'] }, { name: 'sourceContact', label: 'Номер / имейл на подателя' }]} />
              </div>
            )}
            <p className="muted small" style={{ marginTop: 24 }}>Последна актуализация: {new Date().getFullYear()} г. Текстовете са примерни и следва да бъдат прегледани от юрист преди реална употреба.</p>
          </article>
        </div>
      </section>
    </>
  );
}
