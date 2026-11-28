import './globals.css';
import 'leaflet/dist/leaflet.css';
import { LangProvider } from '@/components/LangProvider';

export const metadata = {
  title: { default: 'Еконт Express – Куриерски услуги в България и по света', template: '%s | Еконт Express' },
  description: 'Проследяване на пратки, калкулатор за цени, офиси и автомати, наложен платеж, международни и бизнес доставки с Еконт Express.',
};

export const viewport = { themeColor: '#1E326F', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="bg">
      <body>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
