import './forms.css';
import { useState, type ReactNode } from 'react';
import { Button } from '../ui';
import { closeSheet, openSheet } from '../../store/ui';

export function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="ep-field"><span>{label}</span>{children}</label>; }
export const TextInput = (p: React.InputHTMLAttributes<HTMLInputElement>) => <input className="ep-input" {...p} />;

/* નામ ઉમેરવું/બદલવું — વિભાગ, ફોલ્ડર, વિષય, ટોપિક બધા માટે એક જ શીટ */
function NameForm({ initial, label, onSave, onDelete }: { initial: string; label: string; onSave: (name: string) => string | void; onDelete?: () => void }) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState('');
  const save = () => { const n = v.trim(); if (!n) { setErr('નામ લખો'); return; } const e = onSave(n); if (e) setErr(e); else closeSheet(); };
  return (
    <div className="ep-stack">
      <Field label={label}><TextInput value={v} autoFocus onChange={(e) => { setV(e.target.value); setErr(''); }} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} /></Field>
      {err && <div className="ep-err">{err}</div>}
      <div className="ep-row">{onDelete && <Button variant="danger" icon="trash" onClick={onDelete}>ડિલીટ</Button>}<Button variant="primary" block onClick={save}>સેવ કરો</Button></div>
    </div>
  );
}
export function openNameSheet(o: { title: string; label?: string; initial?: string; onSave: (name: string) => string | void; onDelete?: () => void }) {
  openSheet(<NameForm initial={o.initial || ''} label={o.label || 'નામ'} onSave={o.onSave} onDelete={o.onDelete} />, o.title);
}
/* ખાતરી માંગવી (જૂની confirm() ની જગ્યાએ — એપની પોતાની શીટ) */
export function askConfirm(message: string, onYes: () => void, o: { yes?: string; danger?: boolean; title?: string } = {}) {
  openSheet(
    <div className="ep-stack">
      <div style={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>{message}</div>
      <div className="ep-row"><Button block onClick={() => closeSheet()}>ના</Button><Button block variant={o.danger ? 'danger' : 'primary'} onClick={() => closeSheet(onYes)}>{o.yes || 'હા'}</Button></div>
    </div>, o.title || 'ખાતરી');
}
