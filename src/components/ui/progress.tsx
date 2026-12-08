import './progress.css';
import type { ReactNode } from 'react';
import { EditButton } from './index';

/* ગોળ પ્રગતિ-રિંગ: 70%+ લીલી, 40%+ પીળી, બાકી લાલ (જૂની એપ જેમ) */
export const ringColor = (p: number) => (p >= 70 ? 'var(--success)' : p >= 40 ? 'var(--warn)' : 'var(--danger)');
export function ProgressRing({ pct, size = 62 }: { pct: number; size?: number }) {
  const r = 27, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct));
  return (
    <svg width={size} height={size} viewBox="0 0 66 66" className="ep-ring" aria-label={`${Math.round(p)}%`}>
      <circle cx="33" cy="33" r={r} stroke="var(--surface3)" strokeWidth="7" fill="none" />
      <circle cx="33" cy="33" r={r} stroke={ringColor(p)} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (p / 100) * c} transform="rotate(-90 33 33)" />
      <text x="33" y="38" textAnchor="middle" fontSize={p >= 100 ? 13 : 15} fontWeight="800" fill="var(--ink)">{Math.round(p)}%</text>
    </svg>
  );
}
/* નાના આંકડા-બોક્સ (કુલ ચેપ્ટર / પૂર્ણ / બાકી …) */
export function MiniStats({ items }: { items: [number | string, string][] }) {
  return <div className="ep-mini" style={{ gridTemplateColumns: `repeat(${items.length},1fr)` }}>{items.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>;
}
/* વિભાગ / ફોલ્ડર / વિષય — બધે એક જ કાર્ડ: રિંગ + નામ + પેન્સિલ + › અને નીચે "વિગત જુઓ" */
export function ProgressCard({ pct, title, sub, onOpen, onEdit, details }: { pct: number; title: string; sub?: string; onOpen: () => void; onEdit?: () => void; details?: ReactNode }) {
  return (
    <article className="ep-pc" onClick={onOpen}>
      <div className="ep-pc-head">
        <ProgressRing pct={pct} />
        <div className="ep-pc-body"><div className="ep-pc-t">{title}</div>{sub && <div className="ep-pc-s">{sub}</div>}</div>
        {onEdit && <span onClick={(e) => e.stopPropagation()}><EditButton onClick={onEdit} /></span>}
        <span className="ep-pc-go" aria-hidden>›</span>
      </div>
      {details && <details className="ep-pc-det" onClick={(e) => e.stopPropagation()}><summary>વિગત જુઓ</summary><div className="ep-pc-dbody">{details}</div></details>}
    </article>
  );
}
