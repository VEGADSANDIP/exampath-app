import { Card } from '../../components/ui';
import { gu } from '../../i18n/gu';
/* તબક્કા 2–4 ના પેજ આવે ત્યાં સુધી */
export default function Soon({ title }: { title: string }) {
  return <div className="ep-page"><Card title={title}><div className="ep-dim">{gu.common.soon}</div></Card></div>;
}
