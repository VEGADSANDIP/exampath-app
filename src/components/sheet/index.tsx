import './sheet.css';
import { useEffect } from 'react';
import { uiStore, closeSheet } from '../../store/ui';

/* આખી એપમાં એક જ બોટમ-શીટ અને એક જ ટોસ્ટ (AppShell માં એક વાર મૂકેલા) */
export function SheetHost() {
  const sheet = uiStore.use((s) => s.sheet);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeSheet(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [sheet]);
  if (!sheet) return null;
  return (
    <div className="ep-sheet-wrap">
      <div className="ep-sheet-bg" onClick={() => closeSheet()} />
      <div className="ep-sheet" role="dialog" aria-modal="true" aria-label={sheet.title}>
        <div className="ep-sheet-grab" />
        {sheet.title && <h3 className="ep-sheet-title">{sheet.title}</h3>}
        {sheet.content}
      </div>
    </div>
  );
}
export function ToastHost() {
  const t = uiStore.use((s) => s.toast);
  if (!t) return null;
  return <div className={`ep-toast ${t.kind === 'error' ? 'ep-toast-error' : ''}`} role="status">{t.text}</div>;
}
