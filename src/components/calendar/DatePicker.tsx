import './calendar.css';
import { useState } from 'react';
import { Icon } from '../../icons';

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const WD = ['ર', 'સો', 'મં', 'બુ', 'ગુ', 'શુ', 'શ'];

/* મહિનાનું કેલેન્ડર — ઘણી તારીખ પસંદ કરી શકાય. રિવિઝન તારીખ અને (પછી) બીજે પણ આ જ વપરાશે. */
export function DatePicker({ value, onChange, min, max, done = [] }: { value: string[]; onChange: (v: string[]) => void; min?: string; max?: string; done?: string[] }) {
  const now = new Date();
  const [ym, setYm] = useState<[number, number]>([now.getFullYear(), now.getMonth()]);
  const [y, m] = ym;
  const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  const move = (k: number) => { const d = new Date(y, m + k, 1); setYm([d.getFullYear(), d.getMonth()]); };
  const toggle = (iso: string) => onChange(value.includes(iso) ? value.filter((x) => x !== iso) : [...value, iso].sort());
  const today = isoDate(now.getFullYear(), now.getMonth(), now.getDate());
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div className="ep-cal">
      <div className="ep-cal-head">
        <button type="button" className="ep-ib ep-ib-sm" onClick={() => move(-1)} aria-label="પાછળનો મહિનો"><Icon name="back" size={16} /></button>
        <b>{new Date(y, m, 1).toLocaleDateString('gu-IN', { month: 'long', year: 'numeric' })}</b>
        <button type="button" className="ep-ib ep-ib-sm" onClick={() => move(1)} aria-label="આગળનો મહિનો" style={{ transform: 'scaleX(-1)' }}><Icon name="back" size={16} /></button>
      </div>
      <div className="ep-cal-grid">
        {WD.map((w) => <i key={w} className="wd">{w}</i>)}
        {cells.map((d, i) => {
          if (!d) return <i key={'e' + i} />;
          const iso = isoDate(y, m, d);
          const off = (min && iso < min) || (max && iso > max);
          return <button key={iso} type="button" disabled={!!off} className={`${value.includes(iso) ? 'on' : ''} ${done.includes(iso) ? 'done' : ''} ${iso === today ? 'today' : ''}`} onClick={() => toggle(iso)}>{d}</button>;
        })}
      </div>
    </div>
  );
}
