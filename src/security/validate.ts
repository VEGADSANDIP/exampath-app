import type { AppData } from '../data/types';
import { emptyData } from '../data/types';

/* બેકઅપ/આયાતનો ડેટા ચકાસ્યા વગર સેવ નથી થતો. ખોટો/ખાલી ડેટા નકારાય છે. */
const ARR = ['exams', 'sections', 'sfolders', 'subjects', 'topics', 'qfolders', 'qtests', 'revisions'] as const;

export function parseBackup(raw: unknown): { ok: true; data: AppData } | { ok: false; error: string } {
  let o: unknown = raw;
  if (typeof o === 'string') { try { o = JSON.parse(o); } catch { return { ok: false, error: 'ફાઈલ JSON નથી' }; } }
  if (o && typeof o === 'object' && 'data' in (o as object) && !('exams' in (o as object))) o = (o as { data: unknown }).data;
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { ok: false, error: 'બેકઅપનો આકાર સાચો નથી' };
  const src = o as Record<string, unknown>;
  if (!Array.isArray(src.exams)) return { ok: false, error: 'આ ExamPath નું બેકઅપ નથી (exams નથી)' };
  const out = { ...emptyData(), ...src } as AppData;
  for (const k of ARR) {
    const v = src[k];
    if (v !== undefined && !Array.isArray(v)) return { ok: false, error: `"${k}" યાદી હોવી જોઈએ` };
    (out as Record<string, unknown>)[k] = Array.isArray(v) ? v : [];
  }
  if (!Array.isArray(out.qrevs)) out.qrevs = [];
  if (!out.settings || typeof out.settings !== 'object') out.settings = {};
  return { ok: true, data: out };
}
