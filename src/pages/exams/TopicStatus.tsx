import { useState } from 'react';
import { Button } from '../../components/ui';
import { DatePicker } from '../../components/calendar/DatePicker';
import { askConfirm } from '../../components/forms';
import { closeSheet, openSheet, toast } from '../../store/ui';
import { completeTopic, hasSubtopics, pendingSubtopics, setTopicOpenStatus } from '../../features/exams/actions';
import type { Exam, Topic } from '../../data/types';

export const ST_LABEL = { completed: 'પૂર્ણ', studying: 'ચાલુ', not_started: 'શરૂ નથી' } as const;

/* પૂર્ણ કરતી વખતે રિવિઝન તારીખો (ન પસંદ કરો તો પણ ચાલે) */
function CompleteForm({ topic, exam }: { topic: Topic; exam?: Exam }) {
  const [dates, setDates] = useState<string[]>([]);
  return (
    <div className="ep-stack">
      <div className="ep-dim" style={{ fontSize: 13 }}>{topic.name}<br />જે-જે તારીખે રિવિઝન કરવું હોય ત્યાં ટેપ કરો. રિવિઝન જરૂરી નથી — તારીખ વગર પણ પૂર્ણ કરી શકાય.{exam?.date ? ` પરીક્ષાની તારીખ (${exam.date}) સુધી જ.` : ''}</div>
      <DatePicker value={dates} onChange={setDates} min={new Date().toISOString().slice(0, 10)} max={exam?.date} />
      <div className="ep-dim" style={{ fontSize: 13 }}>{dates.length ? `${dates.length} રિવિઝન તારીખ પસંદ` : 'કોઈ રિવિઝન તારીખ નથી'}</div>
      <Button variant="primary" block icon="check" onClick={() => { completeTopic(topic.id, dates); closeSheet(); toast(dates.length ? `ટોપિક પૂર્ણ! ${dates.length} રિવિઝન સેટ` : 'ટોપિક પૂર્ણ! (રિવિઝન વગર)'); }}>પૂર્ણ કરો</Button>
    </div>
  );
}
/* સ્ટેટસ બદલવાની શીટ — જૂની એપના નિયમ: સબ-ટોપિક બાકી હોય તો પૂર્ણ ન થાય; પૂર્ણ → રિવિઝન તારીખ; પાછું ખોલો તો રિવિઝન રદ */
export function openTopicStatus(topic: Topic, exam?: Exam) {
  const cur = topic.status || 'not_started';
  const pick = (next: 'not_started' | 'studying' | 'completed') => {
    if (next === cur) { closeSheet(); return; }
    if (next === 'completed') {
      const pend = pendingSubtopics(topic.id);
      if (pend.length) { closeSheet(() => toast(`હજુ ${pend.length} સબ-ટોપિક બાકી છે — પહેલા તે પૂર્ણ કરો`, 'error')); return; }
      if (hasSubtopics(topic.id)) { closeSheet(() => { completeTopic(topic.id, []); toast('ટોપિક પૂર્ણ!'); }); return; }
      closeSheet(() => openSheet(<CompleteForm topic={topic} exam={exam} />, 'રિવિઝન ક્યારે કરવું છે?'));
      return;
    }
    const warn = cur === 'completed' && !hasSubtopics(topic.id) ? '\n\n⚠️ આ ટોપિકનું બધું રિવિઝન (પૂર્ણ થયેલું પણ) કેન્સલ થઈ જશે.' : '';
    closeSheet(() => askConfirm(`સ્ટેટસ "${ST_LABEL[cur]}" માંથી "${ST_LABEL[next]}" કરવું છે?${warn}`, () => { setTopicOpenStatus(topic.id, next); toast('સ્ટેટસ બદલાયું'); }, { yes: 'બદલો' }));
  };
  openSheet(
    <div className="ep-stack">
      <div style={{ fontWeight: 700 }}>{topic.name}</div>
      {(['not_started', 'studying', 'completed'] as const).map((k) => <Button key={k} variant={cur === k ? 'primary' : 'secondary'} block onClick={() => pick(k)}>{ST_LABEL[k]}</Button>)}
    </div>, 'સ્ટેટસ બદલો');
}
