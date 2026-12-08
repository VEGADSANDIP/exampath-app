import { useMemo } from 'react';
import { Button, Card, EditButton, EmptyState, IconButton, ListCard, Pill, ProgressBar } from '../../components/ui';
import { SubHeader } from '../../components/layout';
import { FilterButton, FilterEmpty, SearchBar, useFilterSheet } from '../../components/filter';
import { ICON_NAMES, Icon, IconTile, type Tone } from '../../icons';
import { openSheet, toast, closeSheet } from '../../store/ui';
import { useUrlParam } from '../../hooks/usePageMemory';
import { activeCount, chips, decodeFilter, encodeFilter, matchText, pair, passes, type FilterDef, type SortRow } from '../../features/search-filter/engine';
import { byName } from '../../utils/text';

/* નમૂનાનો ડેટા — ફિલ્ટર એન્જિન કેવું કામ કરે છે તે બતાવવા (સાચા ડેટા સાથે કશું જોડાયેલું નથી) */
interface Demo { id: string; name: string; qn: number; times: number; pct: number | null; link: boolean; pend: boolean }
const DEMO: Demo[] = [
  { id: '1', name: '01. કમ્પ્યૂટર : ઈતિહાસના નજરેથી', qn: 65, times: 2, pct: 91, link: true, pend: false },
  { id: '2', name: '02. કમ્પ્યૂટરની પેઢીઓ', qn: 80, times: 1, pct: 86, link: true, pend: true },
  { id: '3', name: '03. કમ્પ્યૂટરના પ્રકાર', qn: 60, times: 0, pct: null, link: false, pend: false },
  { id: '4', name: '04. લાક્ષણિકતા અને મર્યાદાઓ', qn: 20, times: 3, pct: 35, link: true, pend: true },
  { id: '5', name: '05. કમ્પ્યૂટરના ઈનપુટ સાધનો', qn: 82, times: 0, pct: null, link: false, pend: false },
];
const DEFS: FilterDef<Demo>[] = [
  pair('given', 'આપેલી', 'ન આપેલી', (t) => t.times > 0),
  pair('rev', 'રિવિઝન બાકી', 'રિવિઝન પૂર્ણ', (t) => t.pend),
  pair('link', 'ટોપિક લિંક છે', 'લિંક નથી', (t) => t.link),
  chips('score', 'સ્કોર', [['lt40', '40% થી ઓછો'], ['mid', '40–70%'], ['ge70', '70% થી વધુ']], (t, v) => t.pct != null && (v === 'lt40' ? t.pct < 40 : v === 'mid' ? t.pct >= 40 && t.pct < 70 : t.pct >= 70)),
  chips('qn', 'પ્રશ્ન', [['a', '25 સુધી'], ['b', '26–70'], ['c', '70+']], (t, v) => (v === 'a' ? t.qn <= 25 : v === 'b' ? t.qn > 25 && t.qn <= 70 : t.qn > 70)),
];
const SORTS: SortRow[] = [
  { label: 'નામ', options: [{ value: 'name', label: 'A→Z' }, { value: 'name_desc', label: 'Z→A' }] },
  { label: 'સ્કોર', options: [{ value: 'score_desc', label: 'વધુ' }, { value: 'score_asc', label: 'ઓછો' }] },
  { label: 'પ્રયત્ન', options: [{ value: 'tries_desc', label: 'વધુ' }, { value: 'tries_asc', label: 'ઓછા' }] },
];
const sortFn = (s: string) => (a: Demo, b: Demo) =>
  s === 'name' ? byName(a.name, b.name) : s === 'name_desc' ? byName(b.name, a.name)
  : s === 'score_desc' ? (b.pct ?? -1) - (a.pct ?? -1) : s === 'score_asc' ? (a.pct ?? 999) - (b.pct ?? 999)
  : s === 'tries_desc' ? b.times - a.times : s === 'tries_asc' ? a.times - b.times : 0;

const TONES: Tone[] = ['test', 'practice', 'challenge', 'read', 'revision', 'danger', 'neutral'];

export default function Design() {
  // સર્ચ, ફિલ્ટર, ક્રમ URL માં સચવાય છે → બેક દબાવતાં કે રીફ્રેશ પર પણ એ જ રહે
  const [q, setQ] = useUrlParam('q');
  const [fs, setFs] = useUrlParam('f');
  const [sort, setSort] = useUrlParam('s');
  const state = useMemo(() => decodeFilter(fs), [fs]);
  const list = useMemo(() => DEMO.filter((t) => matchText(t.name, q) && passes(DEFS, state, t)).sort(sortFn(sort)), [q, state, sort]);
  const openFilter = useFilterSheet<Demo>({
    sorts: SORTS, sortValue: sort, onSort: setSort, defs: DEFS, state, onState: (s) => setFs(encodeFilter(s)), resultCount: list.length,
    onClear: () => { setFs(''); setSort(''); },
  });

  return (
    <div className="ep-page ep-stack">
      <SubHeader title="ડિઝાઇન સિસ્ટમ" />
      <div className="ep-sec">બટન</div>
      <Card>
        <div className="ep-stack">
          <Button variant="primary" block>મુખ્ય બટન (સફેદ પિલ)</Button>
          <div className="ep-row"><Button>સામાન્ય</Button><Button variant="ghost">રેખા</Button><Button variant="danger" icon="trash">ડિલીટ</Button></div>
          <div className="ep-row"><IconButton icon="back" label="પાછા" /><EditButton /><IconButton icon="bell" label="બેલ" /><IconButton icon="more" label="વધુ" /></div>
        </div>
      </Card>
      <div className="ep-sec">આઇકન ખાનું (36×36 / 44×44) — અર્થ પ્રમાણે રંગ</div>
      <Card>
        <div className="ep-row" style={{ flexWrap: 'wrap' }}>
          {TONES.map((t) => <IconTile key={t} name={(['test', 'practice', 'challenge', 'read', 'revision', 'warn', 'settings'] as const)[TONES.indexOf(t)]} tone={t} size="lg" />)}
        </div>
        <div className="ep-row" style={{ flexWrap: 'wrap', marginTop: 12 }}><Pill tone="test" icon="test">ટેસ્ટ</Pill><Pill tone="practice" icon="practice">પ્રેક્ટિસ</Pill><Pill tone="challenge" icon="challenge">ચેલેન્જ</Pill><Pill tone="revision" icon="revision">રિવિઝન</Pill><Pill>સામાન્ય</Pill></div>
        <div style={{ marginTop: 12 }}><ProgressBar pct={72} /></div>
      </Card>
      <div className="ep-sec">બધા આઇકન (પાતળા / ડ્યુઓટોન)</div>
      <Card><div className="ep-row" style={{ flexWrap: 'wrap', gap: 14 }}>{ICON_NAMES.map((n) => <span key={n} title={n} className="ep-row" style={{ gap: 4 }}><Icon name={n} size={20} /><Icon name={n} size={20} duotone /></span>)}</div></Card>
      <div className="ep-sec">શીટ અને ટોસ્ટ</div>
      <Card><div className="ep-row">
        <Button onClick={() => openSheet(<div className="ep-stack"><div className="ep-dim">ફોનનું બેક બટન દબાવતાં આ શીટ બંધ થાય, પેજ નહીં.</div><Button variant="primary" block onClick={() => closeSheet()}>બરાબર</Button></div>, 'નમૂનો શીટ')}>શીટ ખોલો</Button>
        <Button onClick={() => toast('સેવ થઈ ગયું ✓')}>ટોસ્ટ</Button>
      </div></Card>
      <div className="ep-sec">સર્ચ + ફિલ્ટર + ક્રમ (જીવંત નમૂનો)</div>
      <div className="ep-row"><SearchBar value={q} onChange={setQ} /><FilterButton count={activeCount(state) + (sort ? 1 : 0)} onClick={openFilter} /></div>
      {list.length === 0 ? <FilterEmpty onClear={() => { setFs(''); setSort(''); setQ(''); }} /> : list.map((t) => (
        <ListCard key={t.id} title={t.name}
          badge={t.pct != null ? <Pill tone={t.pct >= 70 ? 'practice' : 'challenge'}>{t.pct}%</Pill> : undefined}
          chips={<><Pill>{t.qn} પ્રશ્નો</Pill>{t.times > 0 && <Pill tone="read">કુલ {t.times} વાર</Pill>}{t.link && <Pill icon="link">ટોપિક</Pill>}</>}
          actions={[
            { icon: 'test', label: 'ટેસ્ટ', tone: 'test' }, { icon: 'practice', label: 'પ્રેક્ટિસ', tone: 'practice', count: t.times || undefined },
            { icon: 'challenge', label: 'ચેલેન્જ', tone: 'challenge' }, { icon: 'read', label: 'વાંચન', tone: 'read' },
          ]} />
      ))}
      <EmptyState text="— નમૂનાનો અંત —" />
    </div>
  );
}
