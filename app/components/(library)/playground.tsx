'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import dynamic from 'next/dynamic';
import {accountOrigin, accountURL} from '../../../lib/account-url';
import type {DocumentedComponent} from '../../../lib/catalog-types';
import type {PreviewLayout, PreviewValues} from './preview-controls';
import RecordedPreview from './recorded-preview';
import styles from './detail.module.css';

const EditablePreview = dynamic(() => import('./editable-preview'));
type State = {view:'loading' | 'guest' | 'free' | 'error'} | {view:'editor'; layout:PreviewLayout; atlas:ImageBitmap};

export default function Playground({item,onChange}: {item:DocumentedComponent; onChange:(values:PreviewValues) => void}) {
  const [state,setState] = useState<State>({view:'loading'});
  const [attempt,retry] = useState(0);
  const active = useRef<ImageBitmap | null>(null);
  const lock = useCallback((view:'guest' | 'free' | 'error') => {
    active.current?.close();
    active.current = null;
    onChange({});
    setState({view});
  }, [onChange]);
  useEffect(() => {
    let current:AbortController | undefined;
    async function refresh() {
      if (document.hidden) return;
      current?.abort();
      const controller = current = new AbortController();
      const {signal} = controller;
      const get = (path:string) => fetch(accountOrigin + path,{credentials:'include', cache:'no-store', signal});
      try {
        const status = await get('/pro/account/status');
        if (!status.ok) throw Error();
        const account = await status.json();
        if (signal.aborted) return;
        if (account.signedIn !== true || account.pro !== true) return lock(account.signedIn === true ? 'free' : 'guest');
        if (active.current) return;
        const base = '/pro/playgrounds/' + item.id + '/';
        const responses = await Promise.all([get(base + 'layout.json'),get(base + 'frames.webp')]);
        if (signal.aborted) return;
        if (responses.some(r => r.status === 401)) return lock('guest');
        if (responses.some(r => r.status === 403)) return lock('free');
        if (responses.some(r => !r.ok)) throw Error();
        const [layout,blob]:[PreviewLayout,Blob] = await Promise.all([responses[0].json(),responses[1].blob()]);
        const atlas = await createImageBitmap(blob);
        if (signal.aborted) { atlas.close(); return; }
        active.current = atlas;
        onChange(Object.fromEntries(layout.fields.map(f => [f.key,f.initial])));
        setState({view:'editor',layout,atlas});
      } catch {
        if (!signal.aborted) lock('error');
      }
    }
    void refresh();
    window.addEventListener('focus',refresh);
    window.addEventListener('pageshow',refresh);
    document.addEventListener('visibilitychange',refresh);
    const timer = window.setInterval(refresh,60000);
    return () => {
      current?.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus',refresh);
      window.removeEventListener('pageshow',refresh);
      document.removeEventListener('visibilitychange',refresh);
      active.current?.close();
      active.current = null;
    };
  }, [item.id,onChange,lock,attempt]);

  if (state.view === 'editor') return <EditablePreview item={item} layout={state.layout} atlas={state.atlas} onChange={onChange}/>;
  return <RecordedPreview name={item.name} src={item.clip} poster={item.poster} tools={
    state.view === 'error' ? <button type="button" onClick={() => retry(n => n + 1)}>Retry Pro access</button>
    : state.view !== 'loading' && <a className={styles.smallButton} href={accountURL}>
      {state.view === 'guest' ? 'Sign in to customize' : 'Customize with Pro'}
    </a>
  }/>;
}
