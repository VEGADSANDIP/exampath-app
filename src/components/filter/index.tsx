import './filter.css';
import { useCallback, useRef } from 'react';
import { Icon } from '../../icons';
import { Button, EmptyState } from '../ui';
import { gu } from '../../i18n/gu';
import { closeSheet, openSheet } from '../../store/ui';
import { useLocation } from '../../app/routes/router';
import { activeCount, togglePair, toggleChip, type FilterDef, type FilterState, type SortRow } from '../../features/search-filter/engine';

/* એક લાઇનમાં બે બાજુ (હા/ના, A→Z/Z→A) — ફરી દબાવો તો બંધ */
export function SortSegment({ options, value, onPick }: { options: { value: string; label: string }[]; value: string; onPick: (v: string) => void }) {
  return <span className="ep-seg">{options.map((o) => <button key={o.value} type="button" className={value === o.value ? 'on' : ''} onClick={() => onPick(o.value)}>{o.label}</button>)}</span>;
}
export function PairToggle({ a, b, value, onChange }: { a: string; b: string; value?: 'y' | 'n'; onChange: (s: 'y' | 'n') => void }) {
  return <span className="ep-seg"><button type="button" className={value === 'y' ? 'on' : ''} onClick={() => onChange('y')}>{a}</button><button type="button" className={value === 'n' ? 'on' : ''} onClick={() => onChange('n')}>{b}</button></span>;
}
export function ChipGroup({ label, opts, value, onToggle }: { label: string; opts: { value: string; label: string }[]; value: string[]; onToggle: (v: string) => void }) {
  return (<><div className="ep-chips-lab">{label}</div><div className="ep-chips">{opts.map((o) => <button key={o.value} type="button" className={value.includes(o.value) ? 'on' : ''} onClick={() => onToggle(o.value)}>{o.label}</button>)}</div></>);
}

/* સર્ચ બોક્સ */
export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <label className="ep-search"><Icon name="search" size={20} /><input type="search" value={value} placeholder={gu.common.search} onChange={(e) => onChange(e.target.value)} /></label>;
}
/* ફિલ્ટર બટન — ચાલુ ફિલ્ટર+ક્રમની સંખ્યા બતાવે */
export function FilterButton({ count, onClick }: { count: number; onClick: () => void }) {
  return <button type="button" className="ep-fbtn" onClick={onClick}><Icon name="filter" size={20} />{gu.common.filter}{count > 0 && <span className="n">{count}</span>}</button>;
}

/* ફિલ્ટર + ક્રમની બોટમ-શીટની અંદરનું લખાણ (openSheet માં મૂકવું). સ્થિતિ બહારથી (URL માં) આવે. */
export function FilterSheetBody<T>({ sorts, sortValue, onSort, defs, state, onState, resultCount, onClear }: {
  sorts: SortRow[]; sortValue: string; onSort: (v: string) => void;
  defs: FilterDef<T>[]; state: FilterState; onState: (s: FilterState) => void;
  resultCount: number; onClear: () => void;
}) {
  return (
    <div>
      <div className="ep-fs-sec">{gu.filter.sort}</div>
      {sorts.map((r) => (
        <div className="ep-fs-row" key={r.label}><span className="ep-fs-lab">{r.label}</span>
          <SortSegment options={r.options} value={sortValue} onPick={(v) => onSort(sortValue === v ? '' : v)} /></div>
      ))}
      <div className="ep-fs-sec">{gu.filter.filter}</div>
      {defs.map((d) => d.kind === 'pair'
        ? <div className="ep-fs-row" key={d.id}><PairToggle a={d.a} b={d.b} value={state[d.id] as 'y' | 'n' | undefined} onChange={(s) => onState(togglePair(state, d.id, s))} /></div>
        : <ChipGroup key={d.id} label={d.label} opts={d.opts} value={(state[d.id] as string[]) || []} onToggle={(v) => onState(toggleChip(state, d.id, v))} />)}
      <div className="ep-fs-foot">
        <Button onClick={onClear} disabled={activeCount(state) === 0 && !sortValue}>{gu.common.clear}</Button>
        <Button variant="primary" onClick={() => closeSheet()}>{gu.filter.show(resultCount)}</Button>
      </div>
    </div>
  );
}
export const FilterEmpty = ({ onClear }: { onClear: () => void }) => <EmptyState text={gu.filter.none} action={<Button small onClick={onClear}>{gu.filter.clearFilters}</Button>} />;

/* પેજમાં વાપરવા: const open = useFilterSheet(cfg)  →  <FilterButton onClick={open}/>
   શીટ ખુલ્લી હોય ત્યારે પણ ફિલ્ટર બદલાતાં (URL બદલાતાં) અંદરનું લખાણ લાઇવ અપડેટ થાય. */
export type FilterCfg<T> = Parameters<typeof FilterSheetBody<T>>[0];
function LiveFilterSheet<T>({ getCfg }: { getCfg: () => FilterCfg<T> }) {
  useLocation(); // URL બદલાય ત્યારે ફરી દોરો
  return <FilterSheetBody {...getCfg()} />;
}
export function useFilterSheet<T>(cfg: FilterCfg<T>, title = gu.filter.filter + ' / ' + gu.filter.sort) {
  const ref = useRef(cfg);
  ref.current = cfg;
  return useCallback(() => openSheet(<LiveFilterSheet getCfg={() => ref.current} />, title), [title]);
}
