import { useMemo } from 'react';
import { Button, EmptyState } from '../../components/ui';
import { SubHeader } from '../../components/layout';
import { askConfirm, openNameSheet } from '../../components/forms';
import { navigate, useLocation, useParams } from '../../app/routes/router';
import { EntCard, useEntControls, type Ent } from '../../features/exams/parts';
import { childFolders, directSubjects, folderPath, folderSubjectsDeep, statOf } from '../../features/exams/selectors';
import { openReorder } from '../../components/forms/Reorder';
import { deleteFolder, deleteSubject, moveSubject, saveFolder, saveSubject } from '../../features/exams/actions';
import { useExam } from '../../features/exams/useExam';

/* /exams/s/:sid?d=ફોલ્ડર — વિભાગ કે ફોલ્ડરની અંદરના સબફોલ્ડર + વિષય */
export default function Section() {
  const { sid } = useParams();
  const { search } = useLocation();
  const fid = new URLSearchParams(search).get('d');
  const { d, exam } = useExam();
  const sec = d?.sections.find((x) => x.id === sid);
  const items = useMemo<Ent[]>(() => {
    if (!d || !exam || !sid) return [];
    const fs: Ent[] = childFolders(d, exam.id, sid, fid).map((f) => ({ id: f.id, name: f.name, kind: 'folder', stat: statOf(d, folderSubjectsDeep(d, exam.id, f)) }));
    const ss: Ent[] = directSubjects(d, exam.id, sid, fid).map((s) => ({ id: s.id, name: s.name, kind: 'subject', stat: statOf(d, [s]) }));
    return [...fs, ...ss];
  }, [d, exam, sid, fid]);
  const c = useEntControls(items);
  if (!d || !exam || !sid || !sec) return <div className="ep-page"><SubHeader title="" fallback="/exams" /><EmptyState text="આ વિભાગ મળ્યો નથી" /></div>;
  const path = folderPath(d, fid);
  const crumb = [sec.name, ...path.map((f) => f.name)].join(' › ');
  const open = (e: Ent) => navigate(e.kind === 'subject' ? `/exams/sub/${e.id}` : `/exams/s/${sid}?d=${e.id}`);
  const addFolder = () => openNameSheet({ title: 'નવું ફોલ્ડર', onSave: (n) => saveFolder(exam.id, null, sid, fid, n) });
  const addSubject = () => openNameSheet({ title: 'નવો વિષય', onSave: (n) => saveSubject(exam.id, null, sid, fid, n) });
  const edit = (e: Ent) => e.kind === 'folder'
    ? openNameSheet({ title: 'ફોલ્ડર એડિટ', initial: e.name, onSave: (n) => saveFolder(exam.id, e.id, sid, fid, n), onDelete: () => askConfirm('આ ફોલ્ડર ડિલીટ થશે. અંદરના વિષયો અને ફોલ્ડર ડિલીટ નહીં થાય — ઉપરના સ્તરે ખસેડાશે. ચાલુ રાખવું છે?', () => deleteFolder(exam.id, e.id), { danger: true, yes: 'ડિલીટ' }) })
    : openNameSheet({ title: 'વિષય એડિટ', initial: e.name, onSave: (n) => saveSubject(exam.id, e.id, sid, fid, n), onDelete: () => askConfirm('આ વિષય, તેના ટોપિક, રિવિઝન અને અભ્યાસ-લોગ બધું ડિલીટ થશે. ચાલુ રાખવું છે?', () => deleteSubject(exam.id, e.id), { danger: true, yes: 'ડિલીટ' }) });
  return (
    <div className="ep-page ep-stack">
      <SubHeader title={path.length ? path[path.length - 1].name : sec.name} fallback="/exams" />
      {path.length > 0 && <div className="ep-dim" style={{ fontSize: 13 }}>{crumb}</div>}
      <div className="ep-row"><Button small icon="plus" onClick={addFolder}>ફોલ્ડર</Button>{items.filter((x) => x.kind === 'subject').length > 1 && <Button small icon="list" onClick={() => openReorder('વિષયનો ક્રમ', (x) => directSubjects(x, exam.id, sid, fid), (id, dir) => moveSubject(directSubjects(d, exam.id, sid, fid).map((z) => z.id), id, dir))}>ક્રમ</Button>}<Button small variant="primary" icon="plus" onClick={addSubject}>વિષય</Button></div>
      {items.length > 0 && c.toolbar}
      {items.length === 0 ? <EmptyState text="આ જગ્યા ખાલી છે" /> : c.list.length === 0 ? c.empty : c.list.map((e) => <EntCard key={e.kind + e.id} e={e} onOpen={() => open(e)} onEdit={() => edit(e)} />)}
    </div>
  );
}
