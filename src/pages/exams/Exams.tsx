import { useMemo } from 'react';
import { Button, EmptyState } from '../../components/ui';
import { navigate } from '../../app/routes/router';
import { openNameSheet, askConfirm } from '../../components/forms';
import { EntCard, openExamSwitcher, useEntControls, type Ent } from '../../features/exams/parts';
import { examSections, sectionSubjects, statOf } from '../../features/exams/selectors';
import { openReorder } from '../../components/forms/Reorder';
import { deleteSection, moveSection, saveSection } from '../../features/exams/actions';
import { useExam } from '../../features/exams/useExam';

/* /exams — સક્રિય પરીક્ષાના વિભાગો */
export default function Exams() {
  const { d, exam } = useExam();
  const items = useMemo<Ent[]>(() => (d && exam ? examSections(d, exam.id).map((s) => ({ id: s.id, name: s.name, kind: 'section' as const, stat: statOf(d, sectionSubjects(d, exam.id, s.id)) })) : []), [d, exam]);
  const c = useEntControls(items);
  if (!d || !exam) return <div className="ep-page"><EmptyState text="હજી ડેટા નથી. સેટિંગ્સમાંથી જૂની એપનો ડેટા લાવો." action={<Button variant="primary" onClick={() => navigate('/settings')}>સેટિંગ્સ</Button>} /></div>;
  const add = () => openNameSheet({ title: 'નવો વિભાગ', onSave: (n) => saveSection(exam.id, null, n) });
  const edit = (e: Ent) => openNameSheet({ title: 'વિભાગ એડિટ', initial: e.name, onSave: (n) => saveSection(exam.id, e.id, n), onDelete: () => askConfirm('આ વિભાગ ડિલીટ થશે. તેમાંના વિષયો "કોઈ વિભાગ નહીં" હેઠળ યથાવત રહેશે. ચાલુ રાખવું છે?', () => deleteSection(exam.id, e.id), { danger: true, yes: 'ડિલીટ' }) });
  return (
    <div className="ep-page ep-stack">
      <div className="ep-row"><h1 style={{ fontSize: 22, flex: 1 }}>{exam.name}</h1>{d.exams.length > 1 && <Button small icon="caret" onClick={() => openExamSwitcher(d)}>બદલો</Button>}{items.length > 1 && <Button small icon="list" onClick={() => openReorder('વિભાગનો ક્રમ', (x) => examSections(x, exam.id), (id, dir) => moveSection(exam.id, id, dir))}>ક્રમ</Button>}<Button small variant="primary" icon="plus" onClick={add}>વિભાગ</Button></div>
      {items.length > 0 && c.toolbar}
      {items.length === 0 ? <EmptyState text="આ પરીક્ષામાં કોઈ વિભાગ નથી" /> : c.list.length === 0 ? c.empty : c.list.map((e) => <EntCard key={e.id} e={e} onOpen={() => navigate(`/exams/s/${e.id}`)} onEdit={() => edit(e)} />)}
    </div>
  );
}
