import './home.css';
import { useMemo, useState } from 'react';
import { Button, EmptyState } from '../../components/ui';
import { ProgressRing } from '../../components/ui/progress';
import { dataStore } from '../../store/data';
import { navigate } from '../../app/routes/router';
import { usePageMemory } from '../../hooks/usePageMemory';
import { openExamSwitcher } from '../../features/exams/parts';
import { examSubjects, getActiveExam, todayStr } from '../../features/exams/selectors';
import { daysLeft, studyStreak } from '../../features/exams/streak';
import { examTests, lastPct, qFolderPath } from '../../features/mock/selectors';
import type { AppData, Exam } from '../../data/types';

const Tile = ({ v, l }: { v: number | string; l: string }) => <div className="hm-tile"><b>{v}</b><span>{l}</span></div>;
const Seg = ({ items, value, onPick }: { items: [string, string][]; value: string; onPick: (v: string) => void }) => (
  <div className="hm-seg">{items.map(([k, l]) => <button key={k} type="button" className={value === k ? 'on' : ''} onClick={() => onPick(k)}>{l}</button>)}</div>
);
const Row = ({ title, sub, pct, onClick }: { title: string; sub?: string; pct?: number; onClick?: () => void }) => (
  <div className="hm-row" onClick={onClick}><span><b>{title}</b>{sub && <small>{sub}</small>}</span>{pct != null && <i className={pct >= 60 ? 'g' : pct >= 30 ? 'y' : 'r'}>{pct}%</i>}</div>
);

function Study({ d, exam }: { d: AppData; exam: Exam }) {
  const [sub, setSub] = usePageMemory('hs', 'today');
  const ids = new Set(examSubjects(d, exam.id).map((s) => s.id));
  const topics = d.topics.filter((t) => ids.has(t.subjectId));
  const done = topics.filter((t) => t.status === 'completed').length;
  const studying = topics.filter((t) => t.status === 'studying');
  const logs = (d.studyLogs || []).filter((l) => ids.has(l.subjectId) && l.date === todayStr());
  const todaySet = new Set<string>(); logs.forEach((l) => { if (l.topicIds?.length) l.topicIds.forEach((x) => todaySet.add(x)); else if (l.topicId) todaySet.add(l.topicId); });
  return (<>
    <div className="hm-tiles"><Tile v={todaySet.size} l="આજે અભ્યાસ" /><Tile v={studying.length} l="ચાલુ ટોપિક" /><Tile v={done} l="પૂર્ણ ટોપિક" /><Tile v={topics.length - done} l="બાકી ટોપિક" /></div>
    <Seg items={[['today', 'આજનો અભ્યાસ'], ['prog', 'ચાલુ ટોપિક']]} value={sub} onPick={setSub} />
    <div className="hm-box">{sub === 'today'
      ? (logs.length ? logs.map((l) => <Row key={l.id} title={d.subjects.find((s) => s.id === l.subjectId)?.name || ''} sub={(l.topicIds || []).map((i) => d.topics.find((t) => t.id === i)?.name).filter(Boolean).join(', ') || l.chapters} />) : <div className="hm-empty">આજે હજી કોઈ અભ્યાસ નથી</div>)
      : (studying.length ? studying.map((t) => <Row key={t.id} title={t.name} sub={d.subjects.find((s) => s.id === t.subjectId)?.name} onClick={() => navigate(`/exams/sub/${t.subjectId}`)} />) : <div className="hm-empty">કોઈ ચાલુ ટોપિક નથી</div>)}</div>
  </>);
}
function Mcq({ d, exam }: { d: AppData; exam: Exam }) {
  const [sub, setSub] = usePageMemory('hm', 'today');
  const tests = examTests(d, exam.id);
  const att = tests.filter((t) => (t.attempts || []).length);
  const today = todayStr();
  const todayList = tests.filter((t) => (t.attempts || []).some((a) => a.date === today));
  const low = att.filter((t) => lastPct(t) < 60).sort((a, b) => lastPct(a) - lastPct(b));
  const avg = att.length ? Math.round(att.reduce((a, t) => a + lastPct(t), 0) / att.length) : 0;
  const list = sub === 'today' ? todayList : low;
  return (<>
    <div className="hm-tiles"><Tile v={todayList.length} l="આજે આપી" /><Tile v={tests.length} l="કુલ ટેસ્ટ" /><Tile v={tests.length - att.length} l="બાકી ટેસ્ટ" /><Tile v={avg + '%'} l="સરેરાશ" /></div>
    <Seg items={[['today', 'આજની ટેસ્ટ'], ['low', 'ઓછા માર્ક']]} value={sub} onPick={setSub} />
    <div className="hm-box">{list.length ? list.map((t) => <Row key={t.id} title={t.name} sub={qFolderPath(d, t.folderId).join(' › ')} pct={lastPct(t)} />) : <div className="hm-empty">{sub === 'today' ? 'આજે હજી કોઈ ટેસ્ટ આપી નથી' : 'ઓછા માર્કની કોઈ ટેસ્ટ નથી'}</div>}</div>
  </>);
}

/* હોમ: પરીક્ષાનું મોટું કાર્ડ (સ્વાઇપ: અભ્યાસ / MCQ), સતત અભ્યાસ, નીચે ટેબ */
export default function Home() {
  const { data: d, status } = dataStore.use((s) => s);
  const [tab, setTab] = usePageMemory<'study' | 'mcq'>('tab', 'study');
  const exam = d ? getActiveExam(d) : undefined;
  const calc = useMemo(() => {
    if (!d || !exam) return null;
    const subs = examSubjects(d, exam.id), ids = new Set(subs.map((s) => s.id));
    const topics = d.topics.filter((t) => ids.has(t.subjectId));
    const done = topics.filter((t) => t.status === 'completed').length;
    const tests = examTests(d, exam.id), att = tests.filter((t) => (t.attempts || []).length);
    const avg = att.length ? Math.round(att.reduce((a, t) => a + lastPct(t), 0) / att.length) : 0;
    const times = tests.reduce((a, t) => a + (((t as { timesBase?: number }).timesBase || 0) + (t.attempts || []).length), 0);
    return { subs: subs.length, total: topics.length, done, pct: topics.length ? Math.round((done / topics.length) * 100) : 0, tests: tests.length, att: att.length, avg, times, streak: studyStreak(d, exam), left: daysLeft(exam.date) };
  }, [d, exam]);
  if (status === 'loading') return <div className="ep-page ep-dim">લોડ થાય છે…</div>;
  if (!d || !exam || !calc) return <div className="ep-page"><EmptyState text="હજી ડેટા નથી. સેટિંગ્સમાંથી જૂની એપનો ડેટા લાવો." action={<Button variant="primary" onClick={() => navigate('/settings')}>સેટિંગ્સ ખોલો</Button>} /></div>;
  const mcq = tab === 'mcq';
  const mcqPct = calc.tests ? Math.round((calc.att / calc.tests) * 100) : 0;
  return (
    <div className="ep-page ep-stack">
      <section className="hm-hero">
        <div className="hm-top">
          <div><div className="hm-name">{mcq ? 'MCQ ટેસ્ટ' : exam.name}</div><div className="hm-date">{mcq ? exam.name : exam.date ? '📅 ' + exam.date : 'અભ્યાસ'}</div></div>
          <span className="ep-row"><Button small onClick={() => navigate(mcq ? '/mock' : '/exams')}>{mcq ? 'ખોલો' : 'વિગત'}</Button>{d.exams.length > 1 && <Button small icon="caret" onClick={() => openExamSwitcher(d)} />}</span>
        </div>
        <div className="hm-ringrow">
          <ProgressRing pct={mcq ? mcqPct : calc.pct} size={120} />
          <div className="hm-stats">
            {mcq ? <><div><span>ટેસ્ટ પૂર્ણ</span><b>{calc.att}/{calc.tests}</b></div><div><span>સરેરાશ સ્કોર</span><b>{calc.avg}%</b></div><div><span>કુલ વખત આપી</span><b>{calc.times}</b></div></>
              : <><div><span>દિવસ બાકી</span><b>{calc.left >= 0 ? calc.left : '-'}</b></div><div><span>ટોપિક પૂર્ણ</span><b>{calc.done}/{calc.total}</b></div><div><span>વિષયો</span><b>{calc.subs}</b></div></>}
          </div>
        </div>
        <div className="hm-dots"><i className={!mcq ? 'on' : ''} /><i className={mcq ? 'on' : ''} /></div>
      </section>
      <div className="hm-streak"><span>સતત અભ્યાસ</span><b>{calc.streak.streak} દિવસ</b><em className={calc.streak.todayDone ? 'ok' : ''}>{calc.streak.todayDone ? 'આજે ✓' : 'આજે બાકી'}</em></div>
      <Seg items={[['study', 'અભ્યાસ'], ['mcq', 'MCQ ટેસ્ટ']]} value={tab} onPick={(v) => setTab(v as 'study' | 'mcq')} />
      {mcq ? <Mcq d={d} exam={exam} /> : <Study d={d} exam={exam} />}
    </div>
  );
}
