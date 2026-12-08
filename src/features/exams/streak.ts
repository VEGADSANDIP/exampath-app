import type { AppData, Exam } from '../../data/types';
import { examSubjects, todayStr } from './selectors';
import { examTests } from '../mock/selectors';

const iso = (dt: Date) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
/* અભ્યાસ/રિવિઝન/ટેસ્ટ — જે દિવસે કંઈ પણ કર્યું તે દિવસો (જૂની એપ activityDates જેમ) */
export function activityDates(d: AppData, exam: Exam): Set<string> {
  const out = new Set<string>();
  const rec = (d as { activity?: Record<string, unknown> }).activity?.[exam.id];
  if (Array.isArray(rec)) rec.forEach((x) => out.add(String(x)));
  else if (rec && typeof rec === 'object') {
    const r = rec as { last?: string; count?: number };
    if (r.last && (r.count || 0) > 0) { const c = new Date(r.last + 'T00:00:00'); for (let i = 0; i < (r.count as number); i++) { out.add(iso(c)); c.setDate(c.getDate() - 1); } }
  }
  const ids = new Set(examSubjects(d, exam.id).map((s) => s.id));
  (d.studyLogs || []).forEach((l) => { if (ids.has(l.subjectId) && l.date) out.add(l.date); });
  d.revisions.forEach((r) => { if (r.subjectId && ids.has(r.subjectId) && r.status === 'completed' && r.completedDate) out.add(r.completedDate); });
  examTests(d, exam.id).forEach((t) => (t.attempts || []).forEach((a) => { if (a.date) out.add(a.date); }));
  return out;
}
export function studyStreak(d: AppData, exam: Exam) {
  const dates = activityDates(d, exam), today = todayStr();
  const todayDone = dates.has(today);
  const c = new Date(today + 'T00:00:00'); if (!todayDone) c.setDate(c.getDate() - 1);
  let streak = 0;
  while (dates.has(iso(c))) { streak++; c.setDate(c.getDate() - 1); }
  return { streak, todayDone };
}
export const daysLeft = (date?: string) => { if (!date) return -1; return Math.ceil((new Date(date + 'T00:00:00').getTime() - new Date(todayStr() + 'T00:00:00').getTime()) / 86400000); };
