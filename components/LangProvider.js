'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const EN = {
  'Начало': 'Home', 'Проследи пратка': 'Track shipment', 'Изпрати пратка': 'Ship now', 'Цени и услуги': 'Prices & services',
  'Офиси': 'Locations', 'Международни пратки': 'International', 'За бизнеса': 'Business', 'За нас': 'About us',
  'Вътрешни пратки': 'Domestic shipping', 'Доставка до адрес': 'Home delivery', 'От офис до офис': 'Office to office',
  'Наложен платеж': 'Cash on delivery', 'Автомати за пратки': 'Parcel lockers', 'Документи и колети': 'Documents & parcels',
  'Заяви куриер': 'Request a courier', 'Калкулатор за цена': 'Price calculator', 'Ценоразпис': 'Rates',
  'Допълнителни услуги': 'Additional services', 'Международни тарифи': 'International rates', 'Намери офис': 'Find a location',
  'Работно време': 'Opening hours', 'Корпоративни решения': 'Corporate solutions', 'Масови пратки': 'Bulk shipping',
  'Договорни цени': 'Contract pricing', 'E-commerce интеграции': 'E-commerce integrations', 'Управление на връщания': 'Returns management',
  'Бизнес профил': 'Business account', 'За компанията': 'Company', 'Новини': 'News', 'Кариери': 'Careers',
  'Международна мрежа': 'Global network', 'Контакти': 'Contact',
  'Частни клиенти': 'Private customers', 'Бизнес клиенти': 'Business customers', 'Помощ': 'Help',
  'Изчисли цена': 'Get a quote', 'Бизнес вход': 'Business login',
  'Правна информация': 'Legal notice', 'Сигурност': 'Security', 'Клиентско обслужване': 'Customer service',
  'Допълнителна информация': 'More information', 'Съобщение за поверителност': 'Privacy notice',
  'Политика за бисквитки': 'Cookie policy', 'Общи условия': 'Terms and conditions', 'Защита на личните данни': 'Data protection',
  'Осведоменост относно измамите': 'Fraud awareness', 'Сигурност на пратките': 'Shipment security', 'Съобщаване за измами': 'Report fraud',
  'Често задавани въпроси': 'FAQ', 'Свържете се с нас': 'Contact us', 'Проследяване на пратка': 'Shipment tracking',
  'Намерете офис': 'Find a location', 'Решаване на спорове': 'Dispute resolution',
  'Всички права запазени.': 'All rights reserved.', 'Последвайте ни': 'Follow us', 'Език': 'Language',
  'Телефон за клиенти': 'Customer hotline', 'Имейл': 'Email', 'Централен офис': 'Head office',
  'Куриерски и логистични услуги в България и по света.': 'Courier and logistics services in Bulgaria and worldwide.',
};

const Ctx = createContext({ lang: 'bg', setLang: () => {}, t: (s) => s });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('bg');
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ppont_lang');
      if (saved === 'en' || saved === 'bg') setLangState(saved);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l) => {
    setLangState(l);
    try { localStorage.setItem('ppont_lang', l); } catch {}
  };
  const t = (s) => (lang === 'en' ? EN[s] || s : s);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

export function LangSwitch({ className = '' }) {
  const { lang, setLang } = useLang();
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label="Език / Language">
      <button type="button" className={lang === 'bg' ? 'active' : ''} onClick={() => setLang('bg')}>Български</button>
      <span aria-hidden="true">|</span>
      <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>English</button>
    </div>
  );
}
