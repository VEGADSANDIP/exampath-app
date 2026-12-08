import type { ReactNode } from 'react';
import { createStore } from './createStore';
import { addPopInterceptor } from '../app/routes/router';

export type Theme = 'dark' | 'light';
const savedTheme = (): Theme => { try { return (localStorage.getItem('ep.theme') as Theme) || 'dark'; } catch { return 'dark'; } };

export const uiStore = createStore<{
  theme: Theme;
  toast: { id: number; text: string; kind: 'ok' | 'error' } | null;
  sheet: { title?: string; content: ReactNode } | null;
}>({ theme: savedTheme(), toast: null, sheet: null });

export function applyTheme(t: Theme = uiStore.get().theme) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#171716' : '#faf9f5');
}
export function setTheme(t: Theme) { try { localStorage.setItem('ep.theme', t); } catch { /* */ } uiStore.set({ theme: t }); applyTheme(t); }

let tid = 0;
export function toast(text: string, kind: 'ok' | 'error' = 'ok') {
  const id = ++tid; uiStore.set({ toast: { id, text, kind } });
  setTimeout(() => { if (uiStore.get().toast?.id === id) uiStore.set({ toast: null }); }, 2600);
}

/* શીટ ખુલે ત્યારે એક history entry ઉમેરાય → ફોનનું બેક દબાવતાં પેજ નહીં, શીટ બંધ થાય */
let sheetPushed = false, closingByUi = false, afterClose: (() => void) | null = null;
addPopInterceptor(() => {
  if (closingByUi) { closingByUi = false; const f = afterClose; afterClose = null; if (f) setTimeout(f, 0); return true; }
  if (sheetPushed) { sheetPushed = false; uiStore.set({ sheet: null }); return true; }
  return false;
});
export function openSheet(content: ReactNode, title?: string) {
  if (!sheetPushed) { history.pushState({ ...(history.state || {}), sheet: true }, ''); sheetPushed = true; }
  uiStore.set({ sheet: { title, content } });
}
/* then: શીટ બંધ થયા પછી ચલાવવાનું કામ (દા.ત. બીજા પેજ પર જવું) — history અને શીટ ગૂંચવાય નહીં તે માટે */
export function closeSheet(then?: () => void) {
  if (!uiStore.get().sheet) { then?.(); return; }
  uiStore.set({ sheet: null });
  if (sheetPushed) { sheetPushed = false; closingByUi = true; afterClose = then ?? null; history.back(); }
  else then?.();
}
