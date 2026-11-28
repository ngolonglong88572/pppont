import { adminConfigured, isAdmin } from '@/lib/auth';
import { getData, hasDb, KEYS } from '@/lib/store';
import LoginForm from '@/components/admin/LoginForm';
import AdminApp from '@/components/admin/AdminApp';
import Logo from '@/components/Logo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Админ панел', robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!adminConfigured()) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <Logo dark />
          <h2>Админ панелът не е активиран</h2>
          <p className="muted">Задайте променлива на средата <code>ADMIN_PASSWORD</code>:</p>
          <ol className="small" style={{ paddingLeft: 18 }}>
            <li>Vercel → вашият проект → <strong>Settings → Environment Variables</strong></li>
            <li>Name: <code>ADMIN_PASSWORD</code>, Value: вашата парола</li>
            <li>Запазете и направете <strong>Redeploy</strong></li>
          </ol>
          <p className="muted small">Локално: създайте файл <code>.env.local</code> с ред <code>ADMIN_PASSWORD=...</code></p>
        </div>
      </div>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;
  const entries = await Promise.all(KEYS.map(async (k) => [k, await getData(k)]));
  return <AdminApp initial={Object.fromEntries(entries)} hasDb={hasDb} />;
}
