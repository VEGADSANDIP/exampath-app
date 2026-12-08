import { useMemo } from 'react';
import { EmptyState } from '../../components/ui';
import { SubHeader } from '../../components/layout';
import { dataStore } from '../../store/data';
import { navigate, useLocation, useParams } from '../../app/routes/router';
import { EntCard, useEntControls, type Ent } from '../../features/exams/parts';
import { childFolders, directSubjects, folderPath, folderSubjectsDeep, getActiveExam, statOf } from '../../features/exams/selectors';

/* /exams/s/:sid?d=ફોલ્ડર — વિભાગ કે ફોલ્ડરની અંદરના સબફોલ્ડર + વિષય */
export default function Section() {
  const { sid } = useParams();
  const { search } = useLocation();
  const fid = new URLSearchParams(search).get('d');
  const d = dataStore.use((s) => s.data);
  const exam = d ? getActiveExam(d) : undefined;
  const sec = d?.sections.find((x) => x.id === sid);
  const items = useMemo<Ent[]>(() => {
    if (!d || !exam || !sid) return [];
    const fs: Ent[] = childFolders(d, exam.id, sid, fid).map((f) => ({ id: f.id, name: f.name, kind: 'folder', stat: statOf(d, folderSubjectsDeep(d, exam.id, f)) }));
    const ss: Ent[] = directSubjects(d, exam.id, sid, fid).map((s) => ({ id: s.id, name: s.name, kind: 'subject', stat: statOf(d, [s]) }));
    return [...fs, ...ss];
  }, [d, exam, sid, fid]);
  const c = useEntControls(items);
  if (!d || !sec) return <div className="ep-page"><SubHeader title="" fallback="/exams" /><EmptyState text="આ વિભાગ મળ્યો નથી" /></div>;
  const path = folderPath(d, fid);
  const crumb = [sec.name, ...path.map((f) => f.name)].join(' › ');
  const open = (e: Ent) => navigate(e.kind === 'subject' ? `/exams/sub/${e.id}` : `/exams/s/${sid}?d=${e.id}`);
  return (
    <div className="ep-page ep-stack">
      <SubHeader title={path.length ? path[path.length - 1].name : sec.name} fallback="/exams" />
      {path.length > 0 && <div className="ep-dim" style={{ fontSize: 13 }}>{crumb}</div>}
      {items.length > 0 && c.toolbar}
      {items.length === 0 ? <EmptyState text="આ જગ્યા ખાલી છે" /> : c.list.length === 0 ? c.empty : c.list.map((e) => <EntCard key={e.kind + e.id} e={e} onOpen={() => open(e)} />)}
    </div>
  );
}
