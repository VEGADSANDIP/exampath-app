import { createStore } from './createStore';
import type { AppData } from '../data/types';
import { kvGet, kvSet, kvDel } from '../services/db';
import { parseBackup } from '../security/validate';

type Status = 'loading' | 'ready' | 'error';
export const dataStore = createStore<{ status: Status; data: AppData | null; error?: string }>({ status: 'loading', data: null });

const KEY = 'main';
let timer: ReturnType<typeof setTimeout> | null = null;

export async function loadData() {
  try {
    const raw = await kvGet<unknown>(KEY);
    if (raw) { const r = parseBackup(raw); if (r.ok) return dataStore.set({ status: 'ready', data: r.data }); }
    dataStore.set({ status: 'ready', data: null });
  } catch (e) { dataStore.set({ status: 'error', error: String((e as Error).message || e) }); }
}
/* ફેરફાર પછી થોડી વારે (ડિબાઉન્સ) સેવ — દર વખતે આખો ડેટા લખવો ન પડે */
export function saveSoon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(flushSave, 300);
}
export async function flushSave() {
  if (timer) { clearTimeout(timer); timer = null; }
  const d = dataStore.get().data; if (d) await kvSet(KEY, d);
}
export async function setData(d: AppData) { dataStore.set({ data: d, status: 'ready' }); await flushSave(); }
export async function clearData() { dataStore.set({ data: null }); await kvDel(KEY); }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) void flushSave(); });

/* ડેટા બદલવા: mutate(d => { d.exams[0].active = true }) — નકલ બનાવી, બદલી, સેવ */
export function mutate(fn: (d: AppData) => void) {
  const cur = dataStore.get().data; if (!cur) return;
  const next = structuredClone(cur); fn(next);
  dataStore.set({ data: next }); saveSoon();
}
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => { void flushSave(); });
