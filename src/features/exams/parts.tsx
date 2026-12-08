/* અભ્યાસના પેજોના કોમન ભાગ: કાર્ડ, સર્ચ/ફિલ્ટર/ક્રમ, પરીક્ષા બદલવાની શીટ */
import { useMemo } from 'react';
import { Button } from '../../components/ui';
import { MiniStats, ProgressCard } from '../../components/ui/progress';
import { FilterButton, FilterEmpty, SearchBar, useFilterSheet } from '../../components/filter';
import { useUrlParam } from '../../hooks/usePageMemory';
import { activeCount, chips, decodeFilter, encodeFilter, matchText, pair, passes, type FilterDef, type SortRow } from '../search-filter/engine';
import { byName } from '../../utils/text';
import { closeSheet, openSheet } from '../../store/ui';
import { mutate } from '../../store/data';
import type { AppData } from '../../data/types';
import type { Stat } from './selectors';


/* વિભાગ / ફોલ્ડર / વિષય — ત્રણેનું એક જ કાર્ડ */
export interface Ent { id: string; name: string; kind: 'section' | 'folder' | 'subject'; stat: Stat }
export function EntCard({ e, onOpen, onEdit }: { e: Ent; onOpen: () => void; onEdit?: () => void }) {
  const s = e.stat;
  const sub = e.kind === 'subject' ? `${s.done}/${s.topics} ચેપ્ટર પૂર્ણ` : `${s.subjects} વિષય · ${s.done}/${s.topics} ચેપ્ટર પૂર્ણ`;
  return (
    <ProgressCard pct={s.pct} title={(e.kind === 'subject' ? '' : '📂 ') + e.name} sub={sub} onOpen={onOpen} onEdit={onEdit}
      details={<>
        <MiniStats items={e.kind === 'subject' ? [[s.topics, 'કુલ ચેપ્ટર'], [s.done, 'પૂર્ણ ચેપ્ટર'], [s.topics - s.done, 'બાકી ચેપ્ટર']] : [[s.subjects, 'વિષય'], [s.done, 'પૂર્ણ ચેપ્ટર'], [s.topics - s.done, 'બાકી ચેપ્ટર']]} />
        <MiniStats items={[[s.revTot, 'કુલ રિવિઝન'], [s.revDone, 'પૂર્ણ રિવિઝન'], [s.revTot - s.revDone, 'બાકી રિવિઝન']]} />
        <MiniStats items={[[s.tests, 'જોડાયેલી ટેસ્ટ'], [s.withT, 'ટેસ્ટ વાળા ટોપિક'], [s.topics - s.withT, 'ટેસ્ટ વગરના']]} />
      </>} />
  );
}

const ENT_DEFS: FilterDef<Ent>[] = [
  pair('done', 'પૂર્ણ', 'અપૂર્ણ', (e) => e.stat.topics > 0 && e.stat.done === e.stat.topics, (e) => e.stat.done < e.stat.topics),
  pair('rev', 'રિવિઝન બાકી', 'રિવિઝન બાકી નથી', (e) => e.stat.revPend > 0),
  pair('test', 'ટેસ્ટ જોડાયેલી', 'ટેસ્ટ નથી', (e) => e.stat.tests > 0),
  chips('pct', 'પ્રગતિ', [['lo', '40% થી ઓછી'], ['mid', '40–70%'], ['hi', '70% થી વધુ']], (e, v) => (v === 'lo' ? e.stat.pct < 40 : v === 'mid' ? e.stat.pct >= 40 && e.stat.pct < 70 : e.stat.pct >= 70)),
];
const ENT_SORTS: SortRow[] = [
  { label: 'નામ', options: [{ value: 'name', label: 'A→Z' }, { value: 'name_desc', label: 'Z→A' }] },
  { label: 'પ્રગતિ', options: [{ value: 'pct_desc', label: 'વધુ' }, { value: 'pct_asc', label: 'ઓછી' }] },
  { label: 'રિવિઝન', options: [{ value: 'rev_desc', label: 'વધુ બાકી' }, { value: 'rev_asc', label: 'ઓછા બાકી' }] },
];
const entSort = (s: string) => (a: Ent, b: Ent) =>
  s === 'name' ? byName(a.name, b.name) : s === 'name_desc' ? byName(b.name, a.name)
  : s === 'pct_desc' ? b.stat.pct - a.stat.pct : s === 'pct_asc' ? a.stat.pct - b.stat.pct
  : s === 'rev_desc' ? b.stat.revPend - a.stat.revPend : s === 'rev_asc' ? a.stat.revPend - b.stat.revPend : 0;

/* કોઈ પણ યાદી માટે: સર્ચ + ફિલ્ટર + ક્રમ (URL માં સચવાય) અને તૈયાર ટૂલબાર */
export function useListControls<T extends { name: string }>(items: T[], defs: FilterDef<T>[], sorts: SortRow[], sortFn: (s: string) => (a: T, b: T) => number) {
  const [q, setQ] = useUrlParam('q');
  const [fs, setFs] = useUrlParam('f');
  const [sort, setSort] = useUrlParam('s');
  const state = useMemo(() => decodeFilter(fs), [fs]);
  const list = useMemo(() => {
    const r = items.filter((x) => matchText(x.name, q) && passes(defs, state, x));
    return sort ? [...r].sort(sortFn(sort)) : r;
  }, [items, q, state, sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const clearAll = () => { setFs(''); setSort(''); setQ(''); };
  const open = useFilterSheet<T>({ sorts, sortValue: sort, onSort: setSort, defs, state, onState: (s) => setFs(encodeFilter(s)), resultCount: list.length, onClear: () => { setFs(''); setSort(''); } });
  const toolbar = <div className="ep-row"><SearchBar value={q} onChange={setQ} /><FilterButton count={activeCount(state) + (sort ? 1 : 0)} onClick={open} /></div>;
  return { list, toolbar, empty: <FilterEmpty onClear={clearAll} />, filtered: !!(q || fs || sort) };
}
export const useEntControls = (items: Ent[]) => useListControls(items, ENT_DEFS, ENT_SORTS, entSort);

/* પરીક્ષા બદલો */
export function openExamSwitcher(d: AppData) {
  openSheet(
    <div className="ep-stack">
      {d.exams.map((e) => (
        <Button key={e.id} variant={e.active ? 'primary' : 'secondary'} block onClick={() => { mutate((x) => x.exams.forEach((y) => { y.active = y.id === e.id; })); closeSheet(); }}>{e.name}</Button>
      ))}
    </div>, 'પરીક્ષા પસંદ કરો');
}
