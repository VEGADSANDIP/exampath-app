import { Card, Pill, Button } from '../../components/ui';
import { dataStore } from '../../store/data';
import { summarize } from '../../data/legacy';
import { navigate } from '../../app/routes/router';

export default function Home() {
  const { data, status } = dataStore.use((s) => s);
  const sum = data ? summarize(data) : null;
  return (
    <div className="ep-page ep-stack">
      <Card title="ExamPath — નવી આવૃત્તિ (તબક્કો 1)">
        {status === 'loading' && <div className="ep-dim">લોડ થાય છે…</div>}
        {status === 'ready' && !sum && (<><div className="ep-dim" style={{ marginBottom: 12 }}>હજી ડેટા નથી. સેટિંગ્સમાંથી જૂની એપનો ડેટા લાવો.</div><Button variant="primary" onClick={() => navigate('/settings')}>સેટિંગ્સ ખોલો</Button></>)}
        {sum && (<div className="ep-row" style={{ flexWrap: 'wrap' }}>
          <Pill>{sum.exams} પરીક્ષા</Pill><Pill>{sum.subjects} વિષય</Pill><Pill>{sum.topics} ટોપિક</Pill><Pill tone="test">{sum.tests} ટેસ્ટ</Pill><Pill tone="practice">{sum.questions} પ્રશ્નો</Pill>
        </div>)}
      </Card>
      <Card title="ડિઝાઇન સિસ્ટમ"><div className="ep-dim" style={{ marginBottom: 12 }}>બધા કોમન બટન, આઇકન, શીટ, ફિલ્ટર એક જ જગ્યાએ જોઈ શકાય.</div><Button onClick={() => navigate('/design')}>ડિઝાઇન પેજ ખોલો</Button></Card>
    </div>
  );
}
