// Векторни илюстрации в цветовете на марката (без външни изображения)

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 760 440" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      {/* skyline */}
      <g fill="#2A3F80">
        <rect x="40" y="150" width="70" height="230" />
        <rect x="120" y="90" width="60" height="290" />
        <rect x="190" y="180" width="80" height="200" />
        <rect x="280" y="60" width="54" height="320" />
        <rect x="344" y="130" width="90" height="250" />
        <rect x="444" y="40" width="64" height="340" />
        <rect x="518" y="150" width="84" height="230" />
        <rect x="612" y="100" width="58" height="280" />
        <rect x="680" y="170" width="80" height="210" />
      </g>
      <g fill="#34498A">
        {Array.from({ length: 9 }).map((_, c) =>
          Array.from({ length: 10 }).map((__, r) => (
            <rect key={`${c}-${r}`} x={52 + c * 80} y={110 + r * 24} width="10" height="12" opacity={(c * 7 + r * 3) % 5 === 0 ? 1 : 0.35} />
          ))
        )}
      </g>
      {/* road */}
      <rect x="0" y="380" width="760" height="60" fill="#18295C" />
      <g fill="#FFFFFF" opacity=".35">
        {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={i * 84} y="408" width="44" height="4" rx="2" />)}
      </g>
      {/* van */}
      <g transform="translate(250 220)">
        <ellipse cx="190" cy="168" rx="190" ry="10" fill="#0F1D47" opacity=".6" />
        <path d="M10 20 Q10 4 26 4 H300 Q314 4 318 16 L352 92 Q380 100 384 120 V150 Q384 160 374 160 H16 Q10 160 10 150 Z" fill="#FFFFFF" />
        <path d="M300 14 H316 L348 90 H300 Z" fill="#C9D3EA" />
        <rect x="10" y="118" width="374" height="10" fill="#1E326F" />
        <rect x="28" y="30" width="150" height="56" rx="4" fill="#1E326F" />
        <text x="103" y="66" textAnchor="middle" fill="#FFFFFF" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="26" letterSpacing="2">Еконт</text>
        <text x="196" y="66" fill="#1E326F" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="15">EXPRESS</text>
        <path d="M196 76 h80" stroke="#1E326F" strokeWidth="3" />
        <rect x="372" y="128" width="14" height="10" rx="2" fill="#F4F5F7" />
        <rect x="282" y="96" width="14" height="4" rx="2" fill="#646B78" />
        {[80, 312].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="160" r="28" fill="#202124" />
            <circle cx={cx} cy="160" r="13" fill="#E2E5EA" />
            <circle cx={cx} cy="160" r="5" fill="#646B78" />
          </g>
        ))}
      </g>
      {/* route pins */}
      <g>
        <path d="M640 40 c-14 0 -24 10 -24 23 c0 17 24 39 24 39 s24 -22 24 -39 c0 -13 -10 -23 -24 -23z" fill="#FFFFFF" />
        <circle cx="640" cy="63" r="8" fill="#1E326F" />
        <path d="M640 110 C 600 170, 520 140, 470 200" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="6 8" fill="none" opacity=".6" />
      </g>
    </svg>
  );
}

export function LockerArt() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className="promo-art">
      <rect x="30" y="14" width="140" height="140" rx="8" fill="#FFFFFF" />
      <rect x="40" y="24" width="120" height="16" rx="3" fill="#1E326F" />
      <text x="100" y="36" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700" fontFamily="Arial">Еконт 24/7</text>
      {[0, 1, 2].map((c) =>
        [0, 1, 2, 3].map((r) => (
          <g key={`${c}${r}`}>
            <rect x={40 + c * 41} y={46 + r * 26} width="37" height="22" rx="2" fill={c === 1 && r === 1 ? '#1E326F' : '#E2E5EA'} />
            <circle cx={72 + c * 41} cy={57 + r * 26} r="2" fill={c === 1 && r === 1 ? '#fff' : '#646B78'} />
          </g>
        ))
      )}
    </svg>
  );
}

export function BoxesArt() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className="promo-art">
      <rect x="20" y="70" width="90" height="70" rx="4" fill="#FFFFFF" />
      <rect x="58" y="70" width="14" height="70" fill="#C9D3EA" />
      <rect x="116" y="88" width="66" height="52" rx="4" fill="#E2E5EA" />
      <rect x="142" y="88" width="12" height="52" fill="#C9D3EA" />
      <rect x="44" y="20" width="70" height="50" rx="4" fill="#F4F5F7" />
      <rect x="72" y="20" width="12" height="50" fill="#E2E5EA" />
      <path d="M140 30 l20 12 -20 12z" fill="#FFFFFF" />
      <path d="M150 30 l20 12 -20 12z" fill="#FFFFFF" opacity=".5" />
    </svg>
  );
}

export function GlobeArt() {
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className="promo-art">
      <circle cx="100" cy="80" r="62" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      <ellipse cx="100" cy="80" rx="28" ry="62" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity=".7" />
      <path d="M38 80 H162 M48 48 H152 M48 112 H152" stroke="#FFFFFF" strokeWidth="2" opacity=".7" />
      <path d="M20 120 Q100 10 182 50" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="5 6" fill="none" />
      <path d="M176 40 l14 8 -16 6z" fill="#FFFFFF" />
    </svg>
  );
}
