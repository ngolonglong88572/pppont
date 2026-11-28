import 'server-only';
import { getData } from './store';

// Всички известия (за админ панела)
export async function getNotifications() {
  return (await getData('notifications')) || [];
}

// Публикуваните и активни известия (за сайта)
export async function getPublishedNotifications() {
  const today = new Date().toISOString().slice(0, 10);
  return (await getNotifications()).filter(
    (n) => n.submitted && (!n.from || n.from <= today) && (!n.until || n.until >= today)
  );
}
