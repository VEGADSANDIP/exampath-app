import './layout.css';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../icons';
import { IconButton, Avatar } from '../ui';
import { Link, ScrollRestorer, navigate, goBack, useLocation } from '../../app/routes/router';
import { SheetHost, ToastHost } from '../sheet';
import { gu } from '../../i18n/gu';

const TABS: { to: string; icon: IconName; label: string; match: (p: string) => boolean }[] = [
  { to: '/', icon: 'home', label: gu.nav.home, match: (p) => p === '/' },
  { to: '/exams', icon: 'exams', label: gu.nav.exams, match: (p) => p.startsWith('/exams') },
  { to: '/mock', icon: 'mock', label: gu.nav.mock, match: (p) => p.startsWith('/mock') },
  { to: '/map', icon: 'map', label: gu.nav.map, match: (p) => p.startsWith('/map') },
  { to: '/calendar', icon: 'calendar', label: gu.nav.calendar, match: (p) => p.startsWith('/calendar') },
];

export function BottomNav() {
  const { path } = useLocation();
  return (
    <nav className="ep-nav" aria-label="મુખ્ય મેનુ"><div className="ep-nav-in">
      {TABS.map((t) => { const on = t.match(path); return <Link key={t.to} to={t.to} className={on ? 'on' : ''}><Icon name={t.icon} size={24} duotone={on} /><span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>{t.label}</span></Link>; })}
    </div></nav>
  );
}
export function Header() {
  return (
    <header className="ep-hd">
      <Avatar name="S" onClick={() => navigate('/settings')} />
      <div className="ep-brand">{gu.appName}</div>
      <IconButton icon="bell" label="નોટિફિકેશન" />
    </header>
  );
}
/* દરેક સ્ક્રીનનું સામાન્ય ખોખું: માથું + સામગ્રી + નીચેનું મેનુ + શીટ + ટોસ્ટ */
export function AppShell({ children }: { children: ReactNode }) {
  return (<><ScrollRestorer /><Header /><main>{children}</main><BottomNav /><SheetHost /><ToastHost /></>);
}
/* ઉપ-પેજનું માથું: બેક + નામ (+ જમણી બાજુ બટન) — બધા ઉપ-પેજમાં એક જ */
export function SubHeader({ title, right, fallback = '/' }: { title: string; right?: ReactNode; fallback?: string }) {
  return (
    <div className="ep-row" style={{ marginBottom: 14 }}>
      <IconButton icon="back" label={gu.common.back} onClick={() => goBack(fallback)} />
      <h1 style={{ fontSize: 20, flex: 1 }}>{title}</h1>{right}
    </div>
  );
}
