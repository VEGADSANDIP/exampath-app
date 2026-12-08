import { createContext, useContext, useEffect, useLayoutEffect, useSyncExternalStore, type ReactNode, type MouseEvent } from 'react';

/* નાનું હેશ-રાઉટર (GitHub Pages માટે). દરેક પેજના સ્થાન (history entry) ને એક અનન્ય key મળે છે,
   જેનાથી બેક દબાવતાં સ્ક્રોલ અને પેજની સ્થિતિ એ જ સ્થાને પાછી આવે. */
export interface Loc { path: string; search: string; key: string; idx: number; type: 'INIT' | 'PUSH' | 'POP' | 'REPLACE' }

const newKey = () => Math.random().toString(36).slice(2, 10);
const parseHash = () => {
  const h = (location.hash || '').replace(/^#/, '') || '/';
  const i = h.indexOf('?');
  return { path: i < 0 ? h : h.slice(0, i) || '/', search: i < 0 ? '' : h.slice(i) };
};
function ensureState() {
  const s = history.state as { key?: string; idx?: number } | null;
  if (!s || !s.key) history.replaceState({ ...(s || {}), key: newKey(), idx: s?.idx ?? 0 }, '');
  return history.state as { key: string; idx: number };
}

let loc: Loc = { ...parseHash(), key: '', idx: 0, type: 'INIT' };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
/* શીટ વગેરે બેક-બટન રોકી શકે (true = રાઉટરે કંઈ કરવું નહીં) */
const interceptors = new Set<() => boolean>();
export const addPopInterceptor = (f: () => boolean) => { interceptors.add(f); return () => { interceptors.delete(f); }; };

export function initRouter() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const s = ensureState();
  loc = { ...parseHash(), key: s.key, idx: s.idx, type: 'INIT' };
  window.addEventListener('popstate', () => {
    for (const f of interceptors) if (f()) return;
    const st = ensureState();
    if (st.key === loc.key) return;
    loc = { ...parseHash(), key: st.key, idx: st.idx, type: 'POP' };
    emit();
  });
}

export function navigate(to: string | number, opts: { replace?: boolean } = {}) {
  if (typeof to === 'number') { history.go(to); return; }
  const cur = ensureState();
  if (opts.replace) {
    history.replaceState({ key: newKey(), idx: cur.idx }, '', '#' + to);
    loc = { ...parseHash(), key: (history.state as { key: string }).key, idx: cur.idx, type: 'REPLACE' };
  } else {
    history.pushState({ key: newKey(), idx: cur.idx + 1 }, '', '#' + to);
    loc = { ...parseHash(), key: (history.state as { key: string }).key, idx: cur.idx + 1, type: 'PUSH' };
  }
  emit();
}
/* સર્ચ/ફિલ્ટર જેવા ફેરફાર — નવી history entry બન્યા વગર સરનામું અપડેટ */
export function replaceSearch(search: string) {
  const cur = ensureState();
  const path = parseHash().path;
  history.replaceState({ key: cur.key, idx: cur.idx }, '', '#' + path + search);
  loc = { ...loc, search, type: 'REPLACE' };
  emit();
}
export const goBack = (fallback = '/') => { if (loc.idx > 0) history.back(); else navigate(fallback, { replace: true }); };

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useLocation = () => useSyncExternalStore(subscribe, () => loc, () => loc);
export const useNavigate = () => navigate;

export function Link({ to, children, className, replace }: { to: string; children: ReactNode; className?: string; replace?: boolean }) {
  const onClick = (e: MouseEvent) => { e.preventDefault(); navigate(to, { replace }); };
  return <a href={'#' + to} className={className} onClick={onClick}>{children}</a>;
}

/* ---- રૂટ ટેબલ ---- */
export interface RouteDef { path: string; element: ReactNode }
const ParamsCtx = createContext<Record<string, string>>({});
export const useParams = () => useContext(ParamsCtx);

function match(pattern: string, path: string): Record<string, string> | null {
  if (pattern === '*') return {};
  const pp = pattern.split('/').filter(Boolean), xp = path.split('/').filter(Boolean);
  const wild = pp[pp.length - 1] === '*';
  if (!wild && pp.length !== xp.length) return null;
  if (wild && xp.length < pp.length - 1) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < pp.length; i++) {
    if (pp[i] === '*') break;
    if (pp[i].startsWith(':')) params[pp[i].slice(1)] = decodeURIComponent(xp[i]);
    else if (pp[i] !== xp[i]) return null;
  }
  return params;
}
export function Routes({ routes }: { routes: RouteDef[] }) {
  const { path } = useLocation();
  for (const r of routes) {
    const p = match(r.path, path);
    if (p) return <ParamsCtx.Provider value={p}>{r.element}</ParamsCtx.Provider>;
  }
  return null;
}

/* ---- સ્ક્રોલ + પેજ સ્થિતિ યાદ ---- */
const MEM_KEY = 'ep.mem.v1';
const mem: Record<string, unknown> = (() => { try { return JSON.parse(sessionStorage.getItem(MEM_KEY) || '{}'); } catch { return {}; } })();
let memTimer: ReturnType<typeof setTimeout> | null = null;
const persistMem = () => {
  if (memTimer) return;
  memTimer = setTimeout(() => { memTimer = null; try { sessionStorage.setItem(MEM_KEY, JSON.stringify(mem)); } catch { /* ભરાઈ ગયું */ } }, 300);
};
export const memGet = <T,>(k: string): T | undefined => mem[k] as T | undefined;
export const memSet = (k: string, v: unknown) => { mem[k] = v; persistMem(); };

/* આખી એપમાં એક જ વાર મૂકવું (AppShell માં): બેક દબાવો તો પેજ એ જ સ્થાને, નવું પેજ ખોલો તો ઉપરથી */
export function ScrollRestorer() {
  const l = useLocation();
  useEffect(() => {
    let t = 0;
    const onScroll = () => { if (t) return; t = window.setTimeout(() => { t = 0; memSet('scroll:' + loc.key, window.scrollY); }, 120); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useLayoutEffect(() => {
    if (l.type === 'REPLACE') return;
    const target = l.type === 'POP' ? memGet<number>('scroll:' + l.key) : undefined;
    if (!target) { window.scrollTo(0, 0); return; }
    let tries = 0;
    const go = () => {
      window.scrollTo(0, target);
      if (Math.abs(window.scrollY - target) > 2 && tries++ < 30) requestAnimationFrame(go);
    };
    go();
  }, [l.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
