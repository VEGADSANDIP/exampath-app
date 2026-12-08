import { useCallback, useState } from 'react';
import { memGet, memSet, useLocation, replaceSearch } from '../app/routes/router';

/* પેજની સ્થિતિ (ખોલેલું ફોલ્ડર, ટેબ વગેરે) આ history-સ્થાન સાથે યાદ રાખે.
   બેક દબાવતાં પેજ એ જ સ્થિતિમાં પાછું આવે. (સ્ક્રોલ માટે ScrollRestorer, સર્ચ/ફિલ્ટર માટે useUrlParam) */
export function usePageMemory<T>(name: string, initial: T): [T, (v: T) => void] {
  const { key } = useLocation();
  const k = `state:${key}:${name}`;
  const [v, setV] = useState<T>(() => (memGet<T>(k) ?? initial));
  const set = useCallback((n: T) => { setV(n); memSet(k, n); }, [k]);
  return [v, set];
}

/* URL માં સર્ચ/ફિલ્ટર/ક્રમ સાચવે (?q=..&f=..&s=..): બેક અને રીફ્રેશ બંનેમાં યથાવત */
export function useUrlParam(name: string, fallback = ''): [string, (v: string) => void] {
  const { search } = useLocation();
  const cur = new URLSearchParams(search).get(name) ?? fallback;
  const set = useCallback((v: string) => {
    const p = new URLSearchParams(window.location.hash.split('?')[1] || '');
    if (v && v !== fallback) p.set(name, v); else p.delete(name);
    const s = p.toString();
    replaceSearch(s ? '?' + s : '');
  }, [name, fallback]);
  return [cur, set];
}
