/* અભ્યાસના ફેરફાર (ઉમેરવું / નામ બદલવું / ડિલીટ / ટોપિક સ્ટેટસ). દરેક ફંક્શન જૂની એપના નિયમ મુજબ. */
import { mutate, dataStore } from '../../store/data';
import { uid } from '../../utils/text';
import { todayStr } from './selectors';
import type { AppData } from '../../data/types';

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const data = () => dataStore.get().data as AppData;
const dropExam = (x: { ex?: string[] }, eid: string) => { x.ex = (x.ex || []).filter((e) => e !== eid); };

/* ---- વિભાગ ---- */
export function saveSection(eid: string, id: string | null, name: string): string | void {
  if (data().sections.some((s) => s.id !== id && (s.ex || []).includes(eid) && same(s.name, name))) return 'આ નામનો વિભાગ પહેલેથી છે';
  mutate((d) => { if (id) { const s = d.sections.find((x) => x.id === id); if (s) s.name = name; } else d.sections.push({ id: uid(), examId: eid, name, ex: [eid] }); });
}
export function deleteSection(eid: string, id: string) {
  mutate((d) => {
    const s = d.sections.find((x) => x.id === id); if (!s) return;
    if ((s.ex || []).filter((e) => e !== eid).length) { dropExam(s, eid); return; } // બીજી પરીક્ષામાં પણ છે → ફક્ત અહીંથી કાઢો
    d.subjects.forEach((x) => { if (x.sectionId === id) { x.sectionId = null; x.folderId = null; } });
    d.sfolders = d.sfolders.filter((f) => f.sectionId !== id);
    d.sections = d.sections.filter((x) => x.id !== id);
  });
}
/* ---- ફોલ્ડર ---- */
export function saveFolder(eid: string, id: string | null, sectionId: string, parentId: string | null, name: string): string | void {
  if (data().sfolders.some((f) => f.id !== id && f.sectionId === sectionId && (f.parentId || null) === parentId && same(f.name, name))) return 'આ નામનું ફોલ્ડર પહેલેથી છે';
  mutate((d) => { if (id) { const f = d.sfolders.find((x) => x.id === id); if (f) f.name = name; } else d.sfolders.push({ id: uid(), examId: eid, sectionId, parentId, name, ex: [eid] }); });
}
export function deleteFolder(eid: string, id: string) {
  mutate((d) => {
    const f = d.sfolders.find((x) => x.id === id); if (!f) return;
    if ((f.ex || []).filter((e) => e !== eid).length) { dropExam(f, eid); return; }
    const up = f.parentId || null; // અંદરનું બધું ઉપરના સ્તરે ખસે, ડિલીટ નહીં
    d.subjects.forEach((x) => { if (x.folderId === id) x.folderId = up; });
    d.sfolders.forEach((x) => { if (x.parentId === id) x.parentId = up; });
    d.sfolders = d.sfolders.filter((x) => x.id !== id);
  });
}
/* ---- વિષય ---- */
export function saveSubject(eid: string, id: string | null, sectionId: string, folderId: string | null, name: string): string | void {
  if (data().subjects.some((s) => s.id !== id && (s.ex || []).includes(eid) && same(s.name, name))) return 'આ નામનો વિષય પહેલેથી છે';
  mutate((d) => { if (id) { const s = d.subjects.find((x) => x.id === id); if (s) s.name = name; } else d.subjects.push({ id: uid(), examId: eid, sectionId, folderId, name, ex: [eid] }); });
}
export function deleteSubject(eid: string, id: string) {
  mutate((d) => {
    const s = d.subjects.find((x) => x.id === id); if (!s) return;
    if ((s.ex || []).filter((e) => e !== eid).length) { dropExam(s, eid); return; }
    const tids = new Set(d.topics.filter((t) => t.subjectId === id).map((t) => t.id));
    d.qtests.forEach((q) => { if (q.topicIds) q.topicIds = q.topicIds.filter((x) => !tids.has(x)); });
    if (d.subtopics) d.subtopics = d.subtopics.filter((x) => !tids.has(x.topicId));
    d.revisions = d.revisions.filter((r) => r.subjectId !== id);
    d.topics = d.topics.filter((t) => t.subjectId !== id);
    if (d.studyLogs) d.studyLogs = d.studyLogs.filter((l) => l.subjectId !== id);
    d.subjects = d.subjects.filter((x) => x.id !== id);
  });
}
/* ---- ટોપિક ---- */
export function saveTopic(subjectId: string, id: string | null, name: string): string | void {
  if (data().topics.some((t) => t.id !== id && t.subjectId === subjectId && same(t.name, name))) return 'આ નામનો ટોપિક પહેલેથી છે';
  mutate((d) => { if (id) { const t = d.topics.find((x) => x.id === id); if (t) t.name = name; } else d.topics.push({ id: uid(), subjectId, name, status: 'not_started' }); });
}
export function deleteTopic(id: string) {
  mutate((d) => {
    const subIds = new Set((d.subtopics || []).filter((x) => x.topicId === id).map((x) => x.id));
    d.topics = d.topics.filter((x) => x.id !== id);
    if (d.subtopics) d.subtopics = d.subtopics.filter((x) => x.topicId !== id);
    d.revisions = d.revisions.filter((r) => r.topicId !== id);
    d.qtests.forEach((q) => { if (q.topicIds) q.topicIds = q.topicIds.filter((x) => x !== id); });
    (d.studyLogs || []).forEach((l) => {
      if (l.topicId === id) l.topicId = '';
      if (l.topicIds) l.topicIds = l.topicIds.filter((x) => x !== id);
      if (l.subtopicIds && subIds.size) l.subtopicIds = l.subtopicIds.filter((x) => !subIds.has(x));
    });
  });
}
export const pendingSubtopics = (topicId: string) => (data().subtopics || []).filter((s) => s.topicId === topicId && !s.completed);
export const hasSubtopics = (topicId: string) => (data().subtopics || []).some((s) => s.topicId === topicId);

/* સ્ટેટસ: શરૂ નથી / ચાલુ — પૂર્ણ નહીં (પૂર્ણ માટે તારીખ સાથે completeTopic) */
export function setTopicOpenStatus(id: string, next: 'not_started' | 'studying') {
  mutate((d) => {
    const t = d.topics.find((x) => x.id === id); if (!t) return;
    t.status = next;
    if (!(d.subtopics || []).some((s) => s.topicId === id)) d.revisions = d.revisions.filter((r) => r.topicId !== id); // સબ-ટોપિક વગર: રિવિઝન રદ
  });
}
/* પૂર્ણ + રિવિઝન તારીખો (તારીખ વગર પણ ચાલે) + આપમેળે અભ્યાસ-નોંધ */
export function completeTopic(id: string, dates: string[]) {
  mutate((d) => {
    const t = d.topics.find((x) => x.id === id); if (!t) return;
    t.status = 'completed'; t.completedDate = todayStr();
    d.revisions = d.revisions.filter((r) => r.topicId !== id);
    [...dates].sort().forEach((due, i) => d.revisions.push({ id: uid(), topicId: id, subjectId: t.subjectId, dueDate: due, status: 'pending', stage: i + 1 }));
    (d.studyLogs = d.studyLogs || []).push({ id: uid(), date: todayStr(), subjectId: t.subjectId, chapters: '', notes: '', topicId: id, topicIds: [id], subtopicIds: [] });
  });
}

/* ---- ક્રમ બદલવો: દેખાતા ભાઈ-ભાંડુઓમાં ઉપર/નીચે (જૂની એપ મુજબ મુખ્ય યાદીમાં બંને જગ્યા અદલાબદલી) ---- */
function swapIn<T extends { id: string }>(arr: T[], sibs: T[], id: string, dir: -1 | 1) {
  const pos = sibs.findIndex((x) => x.id === id), nb = sibs[pos + dir];
  if (pos < 0 || !nb) return;
  const i1 = arr.findIndex((x) => x.id === id), i2 = arr.findIndex((x) => x.id === nb.id);
  [arr[i1], arr[i2]] = [arr[i2], arr[i1]];
}
export const moveSection = (eid: string, id: string, dir: -1 | 1) => mutate((d) => swapIn(d.sections, d.sections.filter((x) => (x.ex || []).includes(eid)), id, dir));
export const moveSubject = (sibIds: string[], id: string, dir: -1 | 1) => mutate((d) => swapIn(d.subjects, sibIds.map((i) => d.subjects.find((s) => s.id === i)!).filter(Boolean), id, dir));
export const moveTopic = (subjectId: string, id: string, dir: -1 | 1) => mutate((d) => swapIn(d.topics, d.topics.filter((t) => t.subjectId === subjectId), id, dir));
