'use client';
import { useSyncExternalStore } from 'react';
import { canonicalFilmId } from '../lib/film-editions.ts';
const listeners = new Set<() => void>();
const pending = new Map<string,string>();
const notify = () => listeners.forEach(fn => fn());
function subscribe(fn) {
  listeners.add(fn);
  window.addEventListener('storage', fn);
  return () => { listeners.delete(fn); window.removeEventListener('storage',fn); };
}
function read(key) {
  if (pending.has(key)) return pending.get(key)!;
  try { return localStorage.getItem(key) || ''; } catch { return ''; }
}
function write(key,value) {
  try { localStorage.setItem(key,value); pending.delete(key); } catch { pending.set(key,value); }
  notify();
}
export function useSaved(): [Set<string>, (id: string) => void] {
  const key='frameindex.saved.v1';
  const raw=useSyncExternalStore(subscribe,()=>read(key),()=>'');
  function ids(text) {
    try { const a=JSON.parse(text); return new Set<string>(Array.isArray(a)?a.map(canonicalFilmId):[]); } catch { return new Set<string>(); }
  }
  return [ids(raw), id => {
    const current=ids(read(key));
    const filmId = canonicalFilmId(id);
    if (current.has(filmId)) current.delete(filmId); else current.add(filmId);
    write(key,JSON.stringify([...current]));
  }];
}
