/* અભ્યાસનું માળખું અને ગણતરી — જૂની એપના નિયમ મુજબ, પણ શુદ્ધ ફંક્શન (UI વગર). */
import type { AppData, Exam, Section, SFolder, Subject, Topic } from '../../data/types';

export const getActiveExam = (d: AppData): Exam | undefined => d.exams.find((e) => e.active) || d.exams[0];
const exHas = (x: { ex?: string[] } | undefined | null, eid: string) => !!(x && x.ex && x.ex.includes(eid));
const folders = (d: AppData) => d.sfolders;

function folderVisible(d: AppData, eid: string, f: SFolder): boolean {
  let x: SFolder | undefined = f, g = 0;
  while (x && g++ < 30) { if (!exHas(x, eid)) return false; const pid: string | null | undefined = x.parentId; x = pid ? folders(d).find((y) => y.id === pid) : undefined; }
  const sc = d.sections.find((z) => z.id === f.sectionId);
  return !sc || exHas(sc, eid);
}
function subjectHidden(d: AppData, eid: string, s: Subject): boolean {
  if (!s.sectionId || !d.sections.some((x) => x.id === s.sectionId)) return s.examId !== eid;
  if (!exHas(s, eid)) return true;
  const sc = d.sections.find((x) => x.id === s.sectionId);
  if (!exHas(sc, eid)) return true;
  if (s.folderId) { const f = folders(d).find((x) => x.id === s.folderId); if (f && !folderVisible(d, eid, f)) return true; }
  return false;
}
export const examSections = (d: AppData, eid: string): Section[] => d.sections.filter((x) => exHas(x, eid));
export const sectionSubjects = (d: AppData, eid: string, sid: string): Subject[] => d.subjects.filter((s) => s.sectionId === sid && !subjectHidden(d, eid, s));
export const childFolders = (d: AppData, eid: string, sid: string, parent: string | null): SFolder[] =>
  folders(d).filter((f) => f.sectionId === sid && (f.parentId || null) === parent && folderVisible(d, eid, f));
export const folderPath = (d: AppData, id: string | null): SFolder[] => {
  const out: SFolder[] = []; let f = folders(d).find((x) => x.id === id), g = 0;
  while (f && g++ < 30) { out.unshift(f); const pid: string | null | undefined = f.parentId; f = pid ? folders(d).find((x) => x.id === pid) : undefined; }
  return out;
};
const descIds = (d: AppData, id: string): string[] => folders(d).filter((f) => f.parentId === id).reduce((a, f) => a.concat(descIds(d, f.id)), [id]);
export const folderSubjectsDeep = (d: AppData, eid: string, f: SFolder): Subject[] => {
  const ids = new Set(descIds(d, f.id));
  return d.subjects.filter((x) => x.sectionId === f.sectionId && x.folderId && ids.has(x.folderId) && !subjectHidden(d, eid, x));
};
export const subjectTopics = (d: AppData, sid: string): Topic[] => d.topics.filter((t) => t.subjectId === sid);
export const directSubjects = (d: AppData, eid: string, sid: string, folderId: string | null) =>
  sectionSubjects(d, eid, sid).filter((s) => (s.folderId || null) === folderId);

/* પ્રગતિ-આંકડા (વિભાગ / ફોલ્ડર / વિષય — ત્રણેમાં એક જ) */
export interface Stat { revTot: number; revDone: number; withT: number; subjects: number; topics: number; done: number; studying: number; pct: number; revPct: number; revPend: number; tests: number }
export function statOf(d: AppData, subs: Subject[]): Stat {
  const ids = new Set(subs.map((s) => s.id));
  const topics = d.topics.filter((t) => ids.has(t.subjectId));
  const done = topics.filter((t) => t.status === 'completed').length;
  const studying = topics.filter((t) => t.status === 'studying').length;
  const revs = d.revisions.filter((r) => r.subjectId && ids.has(r.subjectId));
  const base = topics.reduce((a, t) => a + (t.revCount || 0), 0);
  const rTot = revs.length + base, rDone = revs.filter((r) => r.status === 'completed').length + base;
  const tset = new Set(topics.map((t) => t.id));
  const tests = d.qtests.filter((q) => (q.topicIds || []).some((x) => tset.has(x))).length;
  const withT = topics.filter((t) => d.qtests.some((q) => (q.topicIds || []).includes(t.id))).length;
  return { revTot: rTot, revDone: rDone, withT, subjects: subs.length, topics: topics.length, done, studying, pct: topics.length ? (done / topics.length) * 100 : 0,
    revPct: rTot ? (rDone / rTot) * 100 : 0, revPend: revs.filter((r) => r.status === 'pending').length, tests };
}
export const topicTests = (d: AppData, tid: string) => d.qtests.filter((q) => (q.topicIds || []).includes(tid)).length;
export const topicRevPending = (d: AppData, tid: string) => d.revisions.filter((r) => r.topicId === tid && r.status === 'pending').length;
export const todayStr = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
export const examSubjects = (d: AppData, eid: string): Subject[] => d.subjects.filter((s) => !subjectHidden(d, eid, s));
