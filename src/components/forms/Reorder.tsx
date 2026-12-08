import { IconButton } from '../ui';
import { openSheet } from '../../store/ui';
import { dataStore } from '../../store/data';
import type { AppData } from '../../data/types';

/* ક્રમ બદલવાની શીટ — વિભાગ, વિષય, ટોપિક ત્રણેમાં એક જ. getList હંમેશા તાજો ક્રમ આપે (ડેટા બદલાય તો શીટ જીવંત અપડેટ). */
function ReorderBody({ getList, move }: { getList: (d: AppData) => { id: string; name: string }[]; move: (id: string, dir: -1 | 1) => void }) {
  const d = dataStore.use((s) => s.data);
  const list = d ? getList(d) : [];
  return (
    <div className="ep-stack" style={{ maxHeight: '62vh', overflowY: 'auto' }}>
      <div className="ep-dim" style={{ fontSize: 13 }}>▲ ▼ થી ક્રમ બદલાય છે (ફિલ્ટર/ક્રમ ચાલુ હોય તો "ક્રમ" સાફ કરેલું રાખો).</div>
      {list.map((x, i) => (
        <div key={x.id} className="ep-row" style={{ background: 'var(--surface2)', borderRadius: 14, padding: '8px 12px' }}>
          <span style={{ flex: 1, fontWeight: 600 }}>{x.name}</span>
          <IconButton icon="caret" label="ઉપર" small onClick={() => move(x.id, -1)} className={i === 0 ? 'ep-rot ep-off' : 'ep-rot'} />
          <IconButton icon="caret" label="નીચે" small onClick={() => move(x.id, 1)} className={i === list.length - 1 ? 'ep-off' : ''} />
        </div>
      ))}
    </div>
  );
}
export const openReorder = (title: string, getList: (d: AppData) => { id: string; name: string }[], move: (id: string, dir: -1 | 1) => void) => openSheet(<ReorderBody getList={getList} move={move} />, title);
