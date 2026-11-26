'use client';
import { Bookmark } from 'lucide-react';
import { useSaved } from './review-state';

export function Save({film,full=false}) {
  const [saved,toggle]=useSaved();const active=saved.has(film.id);
  return <button type="button" data-glass={full ? '' : undefined} className={(full?'mk-btn ghost':'bookmark')+(active?' marked':'')} aria-label={(active?'Unsave ':'Save ')+film.product} aria-pressed={active} onClick={()=>toggle(film.id)}><Bookmark size={full?17:16} fill={active?'currentColor':'none'}/>{full&&(active?'Saved':'Save film')}</button>;
}
