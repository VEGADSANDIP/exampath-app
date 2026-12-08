import { useMemo } from 'react';
import { Button, EditButton, EmptyState, ListCard, Pill } from '../../components/ui';
import { askConfirm, openNameSheet } from '../../components/forms';
import { openReorder } from '../../components/forms/Reorder';
import { deleteTopic, moveTopic, saveTopic } from '../../features/exams/actions';
import { ST_LABEL, openTopicStatus } from './TopicStatus';
import { useExam } from '../../features/exams/useExam';
import { SubHeader } from '../../components/layout';
import { useParams } from '../../app/routes/router';
import { chips, pair, type FilterDef, type SortRow } from '../../features/search-filter/engine';
import { useListControls } from '../../features/exams/parts';
import { folderPath, statOf, subjectTopics, topicRevPending, topicTests } from '../../features/exams/selectors';
import { byName } from '../../utils/text';
import type { Topic } from '../../data/types';

type T = Topic & { tests: number; rev: number };
const TONE = { completed: 'practice', studying: 'challenge', not_started: 'danger' } as const;
const DEFS: FilterDef<T>[] = [
  pair('link', 'ટેસ્ટ જોડાયેલી', 'ટેસ્ટ નથી', (t) => t.tests > 0),
  pair('rev', 'રિવિઝન બાકી', 'રિવિઝન બાકી નથી', (t) => t.rev > 0),
  chips('st', 'સ્થિતિ', [['not_started', 'શરૂ નથી'], ['studying', 'ચાલુ'], ['completed', 'પૂર્ણ']], (t, v) => (t.status || 'not_started') === v),
];
const SORTS: SortRow[] = [
  { label: 'નામ', options: [{ value: 'name', label: 'A→Z' }, { value: 'name_desc', label: 'Z→A' }] },
  { label: 'સ્થિતિ', options: [{ value: 'done_first', label: 'પૂર્ણ પહેલા' }, { value: 'pend_first', label: 'બાકી પહેલા' }] },
];
const rank = { completed: 0, studying: 1, not_started: 2 } as const;
const sortFn = (s: string) => (a: T, b: T) =>
  s === 'name' ? byName(a.name, b.name) : s === 'name_desc' ? byName(b.name, a.name)
  : s === 'done_first' ? rank[a.status || 'not_started'] - rank[b.status || 'not_started'] : s === 'pend_first' ? rank[b.status || 'not_started'] - rank[a.status || 'not_started'] : 0;

/* /exams/sub/:id — વિષયના ટોપિક */
export default function Subject() {
  const { id } = useParams();
  const { d, exam } = useExam();
  const sub = d?.subjects.find((x) => x.id === id);
  const items = useMemo<T[]>(() => (d && id ? subjectTopics(d, id).map((t) => ({ ...t, tests: topicTests(d, t.id), rev: topicRevPending(d, t.id) })) : []), [d, id]);
  const c = useListControls(items, DEFS, SORTS, sortFn);
  if (!d || !sub) return <div className="ep-page"><SubHeader title="" fallback="/exams" /><EmptyState text="આ વિષય મળ્યો નથી" /></div>;
  const st = statOf(d, [sub]);
  const sec = d.sections.find((x) => x.id === sub.sectionId);
  const crumb = [sec?.name, ...folderPath(d, sub.folderId || null).map((f) => f.name)].filter(Boolean).join(' › ');
  return (
    <div className="ep-page ep-stack">
      <SubHeader title={sub.name} fallback="/exams" />
      <div className="ep-dim" style={{ fontSize: 13 }}>{crumb && crumb + ' · '}{st.done}/{st.topics} પૂર્ણ</div>
      <div className="ep-row">{items.length > 1 && <Button small icon="list" onClick={() => openReorder('ટોપિકનો ક્રમ', (x) => subjectTopics(x, sub.id), (tid, dir) => moveTopic(sub.id, tid, dir))}>ક્રમ</Button>}<Button small variant="primary" icon="plus" onClick={() => openNameSheet({ title: 'નવો ટોપિક', onSave: (n) => saveTopic(sub.id, null, n) })}>ટોપિક</Button></div>
      {items.length > 0 && c.toolbar}
      {items.length === 0 ? <EmptyState text="કોઈ ટોપિક નથી" /> : c.list.length === 0 ? c.empty : c.list.map((t) => {
        const k = t.status || 'not_started';
        return (
          <ListCard key={t.id} title={t.name}
            badge={<button type="button" className="ep-pill" style={{ ['--tone' as string]: `var(--tone-${TONE[k]})`, border: 'none' }} onClick={() => openTopicStatus(t, exam)}>{ST_LABEL[k]}</button>}
            edit={<EditButton onClick={() => openNameSheet({ title: 'ટોપિક એડિટ', initial: t.name, onSave: (n) => saveTopic(sub.id, t.id, n), onDelete: () => askConfirm('ડિલીટ કરવું છે? આ ટોપિકના સબ-ટોપિક, રિવિઝન, અભ્યાસ-લોગ સંદર્ભ પણ સાફ થશે.', () => deleteTopic(t.id), { danger: true, yes: 'ડિલીટ' }) })} />}
            chips={<>{t.rev > 0 && <Pill tone="revision" icon="revision">{t.rev} રિવિઝન બાકી</Pill>}{t.tests > 0 && <Pill tone="test" icon="test">{t.tests} ટેસ્ટ</Pill>}</>} />
        );
      })}
    </div>
  );
}
