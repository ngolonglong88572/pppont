'use client';
import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, ExternalLink, ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import Social from './Social';
import { FOOTER } from '@/lib/content';
import { useLang, LangSwitch } from './LangProvider';

export default function Footer({ settings }) {
  const { t } = useLang();
  const year = new Date().getFullYear();
  const mainHost = (settings.mainSiteUrl || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>{t('Куриерски и логистични услуги в България и по света.')}</p>
            <ul className="footer-contacts">
              <li><Phone size={16} /><span><strong>{settings.phone}</strong><small>{t('Телефон за клиенти')} · {settings.phoneNote}</small></span></li>
              <li><Mail size={16} /><span><a href={`mailto:${settings.email}`}>{settings.email}</a><small>{t('Имейл')}</small></span></li>
              <li><Clock size={16} /><span>{settings.supportHours}</span></li>
              <li><MapPin size={16} /><span>{settings.address}<small>{t('Централен офис')}</small></span></li>
            </ul>
          </div>
          {FOOTER.map((col) => (
            <div className="footer-col" key={col.title}>
              <h3>{t(col.title)}</h3>
              <ul>
                {col.links.map(([label, href]) => (
                  <li key={href}><Link href={href}>{t(label)}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="container footer-trust">
          <span><ShieldCheck size={16} /> Лицензиран пощенски оператор, вписан в регистъра на КРС</span>
          <span>Плащане с карта, в брой и по банков път</span>
          <span>Доставка в 220 държави</span>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <div className="fb-left">
            <Link href="/" className="fb-logo" aria-label="Еконт"><Logo /></Link>
            <nav className="fb-links" aria-label="Правни връзки">
              <Link href="/legal/privacy">{t('Съобщение за поверителност')}</Link>
              <Link href="/legal/fraud-awareness">{t('Осведоменост относно измамите')}</Link>
              <Link href="/legal/legal">{t('Правна информация')}</Link>
              <Link href="/legal/disputes">{t('Решаване на спорове')}</Link>
              <Link href="/legal/cookies">{t('Политика за бисквитки')}</Link>
            </nav>
          </div>
          <div className="fb-right">
            <a href={settings.mainSiteUrl || '/'} className="fb-main" target={settings.mainSiteUrl?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
              {mainHost || 'Еконт'} <ExternalLink size={14} />
            </a>
            <div className="fb-follow">
              <span>{t('Последвайте ни')}</span>
              <Social settings={settings} />
            </div>
            <div className="fb-lang">
              <span>{t('Език')}:</span>
              <LangSwitch />
            </div>
          </div>
        </div>
        <div className="container fb-copy">
          © {year} {settings.companyName} ({settings.siteName}). {t('Всички права запазени.')}
        </div>
      </div>
    </footer>
  );
}
