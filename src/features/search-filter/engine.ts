/* ફિલ્ટર + ક્રમ + સર્ચનું કોમન એન્જિન — ટેસ્ટ, ટોપિક, વિષય, ફોલ્ડર બધા માટે એક જ.
   દરેક સ્તર ફક્ત પોતાની વ્યાખ્યા (defs) આપે; ગણતરી અહીં એક જ જગ્યાએ. */
export interface PairDef<T> { kind: 'pair'; id: string; a: string; b: string; ta: (x: T) => boolean; tb?: (x: T) => boolean }
export interface ChipsDef<T> { kind: 'chips'; id: string; label: string; opts: { value: string; label: string }[]; test: (x: T, v: string) => boolean }
export type FilterDef<T> = PairDef<T> | ChipsDef<T>;
export interface SortRow { label: string; options: { value: string; label: string }[] }
/* 'y'/'n' = જોડી બટનની બાજુ, string[] = ચિપ્સની પસંદગી */
export type FilterState = Record<string, 'y' | 'n' | string[]>;

export const pair = <T,>(id: string, a: string, b: string, ta: (x: T) => boolean, tb?: (x: T) => boolean): PairDef<T> => ({ kind: 'pair', id, a, b, ta, tb });
export const chips = <T,>(id: string, label: string, opts: [string, string][], test: (x: T, v: string) => boolean): ChipsDef<T> => ({ kind: 'chips', id, label, opts: opts.map(([value, label]) => ({ value, label })), test });

export function passes<T>(defs: FilterDef<T>[], st: FilterState, x: T): boolean {
  for (const d of defs) {
    const v = st[d.id];
    if (v == null || (Array.isArray(v) && v.length === 0)) continue;
    if (d.kind === 'pair') {
      if (v === 'y' && !d.ta(x)) return false;
      if (v === 'n' && !(d.tb ? d.tb(x) : !d.ta(x))) return false;
    } else if (Array.isArray(v) && !v.some((o) => d.test(x, o))) return false;
  }
  return true;
}
export const activeCount = (st: FilterState) => Object.values(st).filter((v) => v != null && (!Array.isArray(v) || v.length > 0)).length;

export function togglePair(st: FilterState, id: string, side: 'y' | 'n'): FilterState {
  const n = { ...st }; if (n[id] === side) delete n[id]; else n[id] = side; return n;
}
export function toggleChip(st: FilterState, id: string, value: string): FilterState {
  const cur = Array.isArray(st[id]) ? (st[id] as string[]) : [];
  const next = cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value];
  const n = { ...st }; if (next.length) n[id] = next; else delete n[id]; return n;
}

/* URL માં સાચવવા: "given:y;score:lt40|mid" */
export function encodeFilter(st: FilterState): string {
  return Object.entries(st).map(([k, v]) => `${k}:${Array.isArray(v) ? v.join('|') : v}`).join(';');
}
export function decodeFilter(s: string): FilterState {
  const out: FilterState = {};
  if (!s) return out;
  for (const part of s.split(';')) {
    const i = part.indexOf(':'); if (i < 1) continue;
    const k = part.slice(0, i), v = part.slice(i + 1);
    if (v === 'y' || v === 'n') out[k] = v; else if (v) out[k] = v.split('|');
  }
  return out;
}

/* નામ-શબ્દોથી સર્ચ: બધા શબ્દ હોવા જોઈએ */
export function matchText(name: string, q: string): boolean {
  const n = name.toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => n.includes(w));
}
