import { useMemo } from 'react';
import { Button, EmptyState } from '../../components/ui';
import { dataStore } from '../../store/data';
import { navigate } from '../../app/routes/router';
import { EntCard, openExamSwitcher, useEntControls, type Ent } from '../../features/exams/parts';
import { examSections, getActiveExam, sectionSubjects, statOf } from '../../features/exams/selectors';

/* /exams — સક્રિય પરીક્ષાના વિભાગો */
export default function Exams() {
  const d = dataStore.use((s) => s.data);
  const exam = d ? getActiveExam(d) : undefined;
  const items = useMemo<Ent[]>(() => (d && exam ? examSections(d, exam.id).map((s) => ({ id: s.id, name: s.name, kind: 'section' as const, stat: statOf(d, sectionSubjects(d, exam.id, s.id)) })) : []), [d, exam]);
  const c = useEntControls(items);
  if (!d || !exam) return <div className="ep-page"><EmptyState text="હજી ડેટા નથી. સેટિંગ્સમાંથી જૂની એપનો ડેટા લાવો." action={<Button variant="primary" onClick={() => navigate('/settings')}>સેટિંગ્સ</Button>} /></div>;
  return (
    <div className="ep-page ep-stack">
      <div className="ep-row"><h1 style={{ fontSize: 22, flex: 1 }}>{exam.name}</h1>{d.exams.length > 1 && <Button small icon="caret" onClick={() => openExamSwitcher(d)}>બદલો</Button>}</div>
      {items.length > 0 && c.toolbar}
      {items.length === 0 ? <EmptyState text="આ પરીક્ષામાં કોઈ વિભાગ નથી" /> : c.list.length === 0 ? c.empty : c.list.map((e) => <EntCard key={e.id} e={e} onOpen={() => navigate(`/exams/s/${e.id}`)} />)}
    </div>
  );
}
