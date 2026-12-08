/* MCQ: પરીક્ષામાં દેખાતા ફોલ્ડર/ટેસ્ટ — જૂની એપ (mqSets) મુજબ. ફોલ્ડર અભ્યાસના માળખાની નકલ (src) પણ હોઈ શકે. */
import type { AppData, QFolder, QTest } from '../../data/types';
import { examSections, examSubjects } from '../exams/selectors';

type QF = QFolder & { src?: 's' | 'f' | 'sub'; srcId?: string };
interface Share { kind?: string; examId?: string; srcId?: string }
const shares = (d: AppData) => ((d as { shares?: Share[] }).shares || []);

export function mqSets(d: AppData, eid: string) {
  const qf = d.qfolders as QF[];
  const full = new Set<string>(qf.filter((f) => !f.src && f.examId === eid).map((f) => f.id).concat(shares(d).filter((x) => x.kind === 'qfolder' && x.examId === eid).map((x) => x.srcId as string)));
  let ch = true;
  while (ch) { ch = false; qf.forEach((f) => { if (!f.src && f.parentId && full.has(f.parentId) && !full.has(f.id)) { full.add(f.id); ch = true; } }); }
  if (qf.some((f) => f.src)) {
    const secs = new Set(examSections(d, eid).map((x) => x.id));
    const subs = new Set(examSubjects(d, eid).map((x) => x.id));
    const fols = new Set(d.sfolders.filter((f) => secs.has(f.sectionId)).map((f) => f.id));
    qf.forEach((f) => { if (f.src && (f.src === 's' ? secs.has(f.srcId as string) : f.src === 'f' ? fols.has(f.srcId as string) : subs.has(f.srcId as string))) full.add(f.id); });
  }
  return full;
}
export const examTests = (d: AppData, eid: string): QTest[] => { const full = mqSets(d, eid); return d.qtests.filter((t) => (t.folderId ? full.has(t.folderId) : t.examId === eid)); };
export const qFolderPath = (d: AppData, id?: string | null): string[] => {
  const out: string[] = []; let f = d.qfolders.find((x) => x.id === id), g = 0;
  while (f && g++ < 30) { out.unshift(f.name); const p: string | null | undefined = f.parentId; f = p ? d.qfolders.find((x) => x.id === p) : undefined; }
  return out;
};
export const lastPct = (t: QTest) => { const a = (t.attempts || []).slice(-1)[0]; return a?.pct ?? 0; };
