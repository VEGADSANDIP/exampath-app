import { Button, Card, EmptyState, ListCard, Pill, ProgressBar } from '../../components/ui';
import { dataStore } from '../../store/data';
import { navigate } from '../../app/routes/router';
import { openExamSwitcher } from '../../features/exams/parts';
import { examSections, examSubjects, getActiveExam, sectionSubjects, statOf, todayStr } from '../../features/exams/selectors';

/* હોમ: સક્રિય પરીક્ષાની એક નજરે સ્થિતિ */
export default function Home() {
  const { data: d, status } = dataStore.use((s) => s);
  if (status === 'loading') return <div className="ep-page ep-dim">લોડ થાય છે…</div>;
  const exam = d ? getActiveExam(d) : undefined;
  if (!d || !exam) return <div className="ep-page"><EmptyState text="હજી ડેટા નથી. સેટિંગ્સમાંથી જૂની એપનો ડેટા લાવો." action={<Button variant="primary" onClick={() => navigate('/settings')}>સેટિંગ્સ ખોલો</Button>} /></div>;

  const subs = examSubjects(d, exam.id);
  const all = statOf(d, subs);
  const ids = new Set(subs.map((s) => s.id));
  const today = todayStr();
  const due = d.revisions.filter((r) => r.status === 'pending' && r.subjectId && ids.has(r.subjectId) && (r.dueDate || '') <= today).length;
  const secs = examSections(d, exam.id).map((s) => ({ s, st: statOf(d, sectionSubjects(d, exam.id, s.id)) }));
  return (
    <div className="ep-page ep-stack">
      <Card title={exam.name}>
        <div className="ep-stack">
          <div className="ep-row" style={{ justifyContent: 'space-between' }}><span className="ep-dim">કુલ પ્રગતિ</span><b>{Math.round(all.pct)}%</b></div>
          <ProgressBar pct={all.pct} />
          <div className="ep-row" style={{ flexWrap: 'wrap' }}>
            <Pill>{all.done}/{all.topics} ટોપિક</Pill><Pill>{all.subjects} વિષય</Pill>
            {all.studying > 0 && <Pill tone="challenge">{all.studying} ચાલુ</Pill>}
            {due > 0 && <Pill tone="revision" icon="revision">આજ સુધીના {due} રિવિઝન</Pill>}
            <Pill tone="test" icon="test">{d.qtests.length} ટેસ્ટ</Pill>
          </div>
          <div className="ep-row"><Button variant="primary" onClick={() => navigate('/exams')}>અભ્યાસ ખોલો</Button>{d.exams.length > 1 && <Button icon="caret" onClick={() => openExamSwitcher(d)}>પરીક્ષા બદલો</Button>}</div>
        </div>
      </Card>
      {secs.length > 0 && <div className="ep-sec">વિભાગ</div>}
      {secs.map(({ s, st }) => (
        <ListCard key={s.id} title={s.name} onOpen={() => navigate(`/exams/s/${s.id}`)} badge={<Pill>{Math.round(st.pct)}%</Pill>}>
          <ProgressBar pct={st.pct} />
        </ListCard>
      ))}
    </div>
  );
}
