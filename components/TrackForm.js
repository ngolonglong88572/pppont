import { Search } from 'lucide-react';

export default function TrackForm({ defaultValue = '', large = false }) {
  return (
    <form action="/tracking" method="get" className={`track-form ${large ? 'large' : ''}`} role="search">
      <label htmlFor={large ? 'track-hero' : 'track-input'} className="sr-only">Номер на пратка</label>
      <input
        id={large ? 'track-hero' : 'track-input'}
        name="n"
        defaultValue={defaultValue}
        placeholder="Въведете номер на пратка, напр. PP1000245781BG"
        autoComplete="off"
        required
        minLength={6}
      />
      <button type="submit" className="btn btn-primary">
        <Search size={18} /> Проследи пратка
      </button>
    </form>
  );
}
