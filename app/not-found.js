import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="login-wrap">
      <div className="login-card" style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 56, color: 'var(--brand)', margin: 0 }}>404</h1>
        <h2>Страницата не е намерена</h2>
        <p className="muted">Възможно е адресът да е променен или страницата да е премахната.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-primary">Към началото</Link>
          <Link href="/tracking" className="btn btn-outline">Проследи пратка</Link>
        </div>
      </div>
    </div>
  );
}
