import { useSyncExternalStore } from 'react';

/* ખૂબ નાનું સ્ટોર (Zustand જેવું) — બહારની લાઇબ્રેરી વગર */
export interface Store<T> {
  get: () => T;
  set: (patch: Partial<T> | ((s: T) => Partial<T>)) => void;
  subscribe: (fn: () => void) => () => void;
  use: <R>(sel: (s: T) => R) => R;
}
export function createStore<T extends object>(initial: T): Store<T> {
  let state = initial;
  const subs = new Set<() => void>();
  const get = () => state;
  const set: Store<T>['set'] = (patch) => {
    const p = typeof patch === 'function' ? patch(state) : patch;
    state = { ...state, ...p };
    subs.forEach((f) => f());
  };
  const subscribe = (fn: () => void) => { subs.add(fn); return () => { subs.delete(fn); }; };
  const use = <R,>(sel: (s: T) => R) => useSyncExternalStore(subscribe, () => sel(state), () => sel(state));
  return { get, set, subscribe, use };
}
