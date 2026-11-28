import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Announcement from '@/components/Announcement';
import SiteNotifications from '@/components/SiteNotifications';
import { getData } from '@/lib/store';
import { getPublishedNotifications } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }) {
  const [settings, notes] = await Promise.all([getData('settings'), getPublishedNotifications()]);
  return (
    <>
      <Header settings={settings} />
      <SiteNotifications items={notes} />
      <Announcement text={settings.announcement} link={settings.announcementLink} />
      <main>{children}</main>
      <Footer settings={settings} />
    </>
  );
}
