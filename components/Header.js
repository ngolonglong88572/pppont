'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X, Phone, Calculator, CircleHelp, Briefcase, Package } from 'lucide-react';
import Logo from './Logo';
import { NAV } from '@/lib/content';
import { useLang, LangSwitch } from './LangProvider';

export default function Header({ settings }) {
  const pathname = usePathname();
  const { t } = useLang();
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [mobileSub, setMobileSub] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href.split('#')[0].split('?')[0]));

  const enter = (i) => {
    clearTimeout(timer.current);
    setOpen(i);
  };
  const leave = () => {
    timer.current = setTimeout(() => setOpen(null), 160);
  };

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar-inner">
          <nav className="topbar-left" aria-label="Тип клиент">
            <Link href="/" className={!pathname.startsWith('/business') ? 'active' : ''}>{t('Частни клиенти')}</Link>
            <Link href="/business" className={pathname.startsWith('/business') ? 'active' : ''}>{t('Бизнес клиенти')}</Link>
          </nav>
          <div className="topbar-right">
            <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="topbar-link hide-sm">
              <Phone size={14} /> {settings.phone}
            </a>
            <Link href="/prices#calculator" className="topbar-link hide-sm"><Calculator size={14} /> {t('Изчисли цена')}</Link>
            <Link href="/support" className="topbar-link"><CircleHelp size={14} /> {t('Помощ')}</Link>
            <LangSwitch className="hide-sm" />
            <Link href="/business#account" className="topbar-btn hide-sm"><Briefcase size={14} /> {t('Бизнес вход')}</Link>
          </div>
        </div>
      </div>

      <div className="mainbar">
        <div className="container mainbar-inner">
          <Link href="/" className="brand" aria-label="Еконт – начало">
            <Logo />
          </Link>

          <nav className="mainnav" aria-label="Основна навигация">
            <ul>
              {NAV.map((item, i) => (
                <li
                  key={item.href}
                  className={`nav-item ${item.children ? 'has-children' : ''} ${open === i ? 'open' : ''}`}
                  onMouseEnter={() => item.children && enter(i)}
                  onMouseLeave={() => item.children && leave()}
                >
                  {item.children ? (
                    <button
                      type="button"
                      className={`nav-link ${isActive(item.href) ? 'active' : ''}`}
                      aria-expanded={open === i}
                      onClick={() => setOpen(open === i ? null : i)}
                    >
                      {t(item.label)} <ChevronDown size={14} className="chev" />
                    </button>
                  ) : (
                    <Link href={item.href} className={`nav-link ${isActive(item.href) ? 'active' : ''}`}>
                      {t(item.label)}
                    </Link>
                  )}
                  {item.children && (
                    <div className="dropdown" role="menu">
                      <div className="dropdown-head">
                        <Link href={item.href}>{t(item.label)} →</Link>
                      </div>
                      <div className="dropdown-grid">
                        {item.children.map((c) => (
                          <Link key={c.href} href={c.href} className="dropdown-item" role="menuitem" onClick={() => setOpen(null)}>
                            <strong>{t(c.label)}</strong>
                            <span>{c.desc}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <Link href="/tracking" className="mobile-track" aria-label="Проследи пратка"><Package size={20} /></Link>
          <button className="burger" type="button" aria-label="Меню" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
            {mobile ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobile && (
          <div className="mobile-nav">
            <ul>
              {NAV.map((item, i) => (
                <li key={item.href}>
                  {item.children ? (
                    <>
                      <button type="button" className="m-link" onClick={() => setMobileSub(mobileSub === i ? null : i)}>
                        {t(item.label)} <ChevronDown size={16} className={mobileSub === i ? 'rot' : ''} />
                      </button>
                      {mobileSub === i && (
                        <ul className="m-sub">
                          <li><Link href={item.href}>{t(item.label)} – всички</Link></li>
                          {item.children.map((c) => (
                            <li key={c.href}><Link href={c.href} onClick={() => setMobile(false)}>{t(c.label)}</Link></li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link href={item.href} className="m-link">{t(item.label)}</Link>
                  )}
                </li>
              ))}
            </ul>
            <div className="m-extra">
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`}><Phone size={16} /> {settings.phone}</a>
              <Link href="/support"><CircleHelp size={16} /> {t('Помощ')}</Link>
              <Link href="/business#account"><Briefcase size={16} /> {t('Бизнес вход')}</Link>
              <LangSwitch />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
