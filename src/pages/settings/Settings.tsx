import { useRef, useState } from 'react';
import { Button, Card, Pill } from '../../components/ui';
import { SubHeader } from '../../components/layout';
import { Icon } from '../../icons';
import { dataStore, setData, clearData } from '../../store/data';
import { findLegacyData, readBackupFile, summarize } from '../../data/legacy';
import { uiStore, setTheme, toast } from '../../store/ui';
import { APP_VERSION, APP_BUILT } from '../../config/version';
import type { AppData } from '../../data/types';

export default function Settings() {
  const data = dataStore.use((s) => s.data);
  const theme = uiStore.use((s) => s.theme);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const sum = data ? summarize(data) : null;

  const adopt = async (d: AppData, from: string) => {
    const s = summarize(d);
    await setData(d);
    toast(`${from}: ${s.topics} ટોપિક, ${s.tests} ટેસ્ટ, ${s.questions} પ્રશ્નો લવાયા`);
  };
  const fromOld = async () => {
    setBusy(true);
    const r = await findLegacyData();
    if (r.ok) await adopt(r.data, r.from); else toast(r.error, 'error');
    setBusy(false);
  };
  const fromFile = async (f?: File | null) => {
    if (!f) return;
    setBusy(true);
    const r = await readBackupFile(f);
    if (r.ok) await adopt(r.data, 'બેકઅપ ફાઈલ'); else toast(r.error, 'error');
    setBusy(false);
    if (file.current) file.current.value = '';
  };
  const exportJson = () => {
    if (!data) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `exampath-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="ep-page ep-stack">
      <SubHeader title="સેટિંગ્સ" />
      <Card title="થીમ">
        <div className="ep-row">
          <Button variant={theme === 'dark' ? 'primary' : 'secondary'} icon="moon" onClick={() => setTheme('dark')}>ડાર્ક</Button>
          <Button variant={theme === 'light' ? 'primary' : 'secondary'} icon="sun" onClick={() => setTheme('light')}>લાઇટ</Button>
        </div>
      </Card>
      <Card title="જૂની એપનો ડેટા">
        <div className="ep-dim" style={{ marginBottom: 12 }}>જૂની એપનો ડેટા ફક્ત વાંચીને અહીં નકલ થાય છે. જૂની એપનો ડેટા કદી બદલાતો કે ભૂંસાતો નથી.</div>
        {sum && <div className="ep-row" style={{ flexWrap: 'wrap', marginBottom: 12 }}><Pill>{sum.exams} પરીક્ષા</Pill><Pill>{sum.topics} ટોપિક</Pill><Pill tone="test">{sum.tests} ટેસ્ટ</Pill><Pill tone="practice">{sum.questions} પ્રશ્નો</Pill></div>}
        <div className="ep-stack">
          <Button variant="primary" block icon="download" disabled={busy} onClick={fromOld}>આ ફોનની જૂની એપમાંથી લાવો</Button>
          <Button block icon="upload" disabled={busy} onClick={() => file.current?.click()}>બેકઅપ ફાઈલમાંથી લાવો</Button>
          <input ref={file} type="file" accept=".json,application/json,text/plain" hidden onChange={(e) => fromFile(e.target.files?.[0])} />
          {data && <Button block icon="download" onClick={exportJson}>આ ડેટાનું બેકઅપ સાચવો (JSON)</Button>}
          {data && <Button variant="danger" block icon="trash" onClick={() => { if (confirm('નવી એપનો ડેટા હટાવવો? (જૂની એપનો ડેટા સલામત રહેશે)')) void clearData(); }}>નવી એપનો ડેટા હટાવો</Button>}
        </div>
      </Card>
      <Card title="એપ વિશે"><div className="ep-row"><Icon name="settings" size={20} /><span>આવૃત્તિ {APP_VERSION} · {APP_BUILT}</span></div></Card>
    </div>
  );
}
