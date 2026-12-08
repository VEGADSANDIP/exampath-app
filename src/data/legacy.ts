import type { AppData } from './types';
import { parseBackup } from '../security/validate';

/* જૂની એપ (index.html) નો ડેટા વાંચવા માટે — ફક્ત વાંચે છે, જૂની એપનો ડેટા કદી બદલતો/ભૂંસતો નથી.
   જૂની એપ એ જ સાઇટ (vegadsandip.github.io) પર હોય અને એ જ બ્રાઉઝરમાં ચાલી હોય તો ડેટા સીધો મળે. */
const OLD_IDB = 'examPathDB', OLD_STORE = 'kv', OLD_KEY = 'main', OLD_LS = 'examPathData_v1';

async function readOldIdb(): Promise<unknown | undefined> {
  const anyIdb = indexedDB as IDBFactory & { databases?: () => Promise<{ name?: string }[]> };
  if (!anyIdb.databases) return undefined; // ન હોય તો ખાલી ડેટાબેઝ ન બને તે માટે છોડી દઈએ
  const list = await anyIdb.databases();
  if (!list.some((d) => d.name === OLD_IDB)) return undefined;
  return new Promise((res) => {
    const rq = indexedDB.open(OLD_IDB);
    rq.onupgradeneeded = () => { try { rq.transaction?.abort(); } catch { /* જૂનો ડેટાબેઝ ક્યારેય બનાવવો/બદલવો નથી */ } };
    rq.onerror = () => res(undefined);
    rq.onsuccess = () => {
      const d = rq.result;
      try {
        if (!d.objectStoreNames.contains(OLD_STORE)) { d.close(); return res(undefined); }
        const g = d.transaction(OLD_STORE, 'readonly').objectStore(OLD_STORE).get(OLD_KEY);
        g.onsuccess = () => { d.close(); res(g.result); };
        g.onerror = () => { d.close(); res(undefined); };
      } catch { d.close(); res(undefined); }
    };
  });
}

export async function findLegacyData(): Promise<{ ok: true; data: AppData; from: string } | { ok: false; error: string }> {
  try {
    const v = await readOldIdb();
    if (v) { const r = parseBackup(v); if (r.ok) return { ok: true, data: r.data, from: 'જૂની એપ (ડેટાબેઝ)' }; }
  } catch { /* આગળ જુઓ */ }
  try {
    const raw = localStorage.getItem(OLD_LS);
    if (raw) { const r = parseBackup(raw); if (r.ok) return { ok: true, data: r.data, from: 'જૂની એપ (લોકલ)' }; }
  } catch { /* આગળ */ }
  return { ok: false, error: 'આ બ્રાઉઝરમાં જૂની એપનો ડેટા મળ્યો નથી' };
}

export async function readBackupFile(file: File): Promise<{ ok: true; data: AppData } | { ok: false; error: string }> {
  if (file.size > 200 * 1024 * 1024) return { ok: false, error: 'ફાઈલ બહુ મોટી છે' };
  return parseBackup(await file.text());
}

export function summarize(d: AppData) {
  return {
    exams: d.exams.length, sections: d.sections.length, subjects: d.subjects.length, topics: d.topics.length,
    tests: d.qtests.length, questions: d.qtests.reduce((n, t) => n + (t.questions?.length || 0), 0),
  };
}
