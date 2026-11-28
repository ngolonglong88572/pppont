'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Clock, Phone, MapPin, Locate, Navigation } from 'lucide-react';

const norm = (s) => String(s || '').toLowerCase();

export default function OfficeFinder({ offices, initialType = 'all' }) {
  const [q, setQ] = useState('');
  const [type, setType] = useState(initialType);
  const [city, setCity] = useState('');
  const [active, setActive] = useState(null);
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const LRef = useRef(null);
  const markers = useRef({});

  const cities = useMemo(() => [...new Set(offices.map((o) => o.city))].sort((a, b) => a.localeCompare(b, 'bg')), [offices]);
  const list = useMemo(
    () =>
      offices.filter(
        (o) =>
          (type === 'all' || o.type === type) &&
          (!city || o.city === city) &&
          (!q || norm(`${o.name} ${o.city} ${o.address} ${o.services.join(' ')}`).includes(norm(q)))
      ),
    [offices, q, type, city]
  );
  const current = offices.find((o) => o.id === active);

  // инициализация на картата (Leaflet + OpenStreetMap)
  useEffect(() => {
    let cancelled = false;
    import('leaflet').then((mod) => {
      if (cancelled || mapRef.current || !mapEl.current) return;
      const L = mod.default || mod;
      LRef.current = L;
      const map = L.map(mapEl.current, { scrollWheelZoom: false }).setView([42.75, 25.3], 7);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      mapRef.current = map;
      setTimeout(() => map.invalidateSize(), 50);
      drawMarkers();
    });
    return () => {
      cancelled = true;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function drawMarkers() {
    const L = LRef.current;
    const map = mapRef.current;
    if (!L || !map) return;
    Object.values(markers.current).forEach((m) => m.remove());
    markers.current = {};
    list.forEach((o) => {
      const icon = L.divIcon({ className: '', html: `<div class="pin ${o.type === 'locker' ? 'locker' : ''} ${o.id === active ? 'active' : ''}"><i></i></div>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] });
      const m = L.marker([o.lat, o.lng], { icon }).addTo(map);
      m.bindPopup(`<strong>${o.name}</strong><br>${o.address}<br>Пон–Пет: ${o.hours.weekdays}`);
      m.on('click', () => setActive(o.id));
      markers.current[o.id] = m;
    });
    if (list.length && !active) {
      const b = L.latLngBounds(list.map((o) => [o.lat, o.lng]));
      map.fitBounds(b, { padding: [40, 40], maxZoom: 14 });
    }
  }

  useEffect(drawMarkers, [list, active]); // eslint-disable-line react-hooks/exhaustive-deps

  function select(o) {
    setActive(o.id);
    const map = mapRef.current;
    if (map) {
      map.setView([o.lat, o.lng], 15, { animate: true });
      setTimeout(() => markers.current[o.id]?.openPopup(), 300);
    }
  }

  function nearMe() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const d = (o) => (o.lat - latitude) ** 2 + (o.lng - longitude) ** 2;
      const nearest = [...offices].sort((a, b) => d(a) - d(b))[0];
      if (nearest) { setCity(''); setQ(''); select(nearest); }
    });
  }

  return (
    <>
      <div className="office-layout">
        <div className="office-side">
          <div className="office-filters">
            <div className="office-search">
              <Search size={18} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Търсене по град, адрес или услуга" aria-label="Търсене на офис" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Град">
                <option value="">Всички градове</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
              <button type="button" className="btn btn-outline" onClick={nearMe} title="Най-близък до мен"><Locate size={16} /></button>
            </div>
            <div className="segmented" style={{ width: '100%' }}>
              {[['all', 'Всички'], ['office', 'Офиси'], ['locker', 'Автомати']].map(([k, l]) => (
                <button key={k} type="button" style={{ flex: 1 }} className={type === k ? 'active' : ''} onClick={() => setType(k)}>{l}</button>
              ))}
            </div>
            <span className="office-count">Намерени: {list.length} локации</span>
          </div>
          <ul className="office-list">
            {list.map((o) => (
              <li key={o.id}>
                <button type="button" className={`office-item ${active === o.id ? 'active' : ''}`} onClick={() => select(o)}>
                  <strong>{o.name}</strong>
                  <span className="addr">{o.city}, {o.address}</span>
                  <span className="hrs"><Clock size={13} /> Пон–Пет {o.hours.weekdays} · Съб {o.hours.saturday}</span>
                </button>
              </li>
            ))}
            {!list.length && <li style={{ padding: 20 }} className="muted">Няма намерени локации по зададените критерии.</li>}
          </ul>
        </div>
        <div ref={mapEl} className="map" aria-label="Карта на офисите" />
      </div>

      {current && (
        <div className="card office-detail">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="badge">{current.type === 'locker' ? 'Автомат за пратки' : 'Офис'}</span>
              <h3 style={{ marginTop: 8 }}>{current.name}</h3>
              <p className="muted" style={{ display: 'flex', gap: 6, alignItems: 'center' }}><MapPin size={15} /> {current.city}, {current.address}</p>
            </div>
            <a className="btn btn-primary" href={`https://www.openstreetmap.org/directions?to=${current.lat}%2C${current.lng}`} target="_blank" rel="noopener noreferrer"><Navigation size={16} /> Упътване</a>
          </div>
          <div className="grid-3">
            <div>
              <h4 style={{ fontSize: 14, marginBottom: 6 }}><Clock size={14} style={{ verticalAlign: -2 }} /> Работно време</h4>
              <table className="hours-table small"><tbody>
                <tr><td>Пон – Пет</td><td style={{ paddingLeft: 12 }}>{current.hours.weekdays}</td></tr>
                <tr><td>Събота</td><td style={{ paddingLeft: 12 }}>{current.hours.saturday}</td></tr>
                <tr><td>Неделя</td><td style={{ paddingLeft: 12 }}>{current.hours.sunday}</td></tr>
              </tbody></table>
            </div>
            <div>
              <h4 style={{ fontSize: 14, marginBottom: 6 }}><Phone size={14} style={{ verticalAlign: -2 }} /> Контакт</h4>
              <p className="small">{current.phone}</p>
            </div>
            <div>
              <h4 style={{ fontSize: 14, marginBottom: 6 }}>Услуги</h4>
              <div className="chips">{current.services.map((s) => <span key={s} className="badge badge-grey">{s}</span>)}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
