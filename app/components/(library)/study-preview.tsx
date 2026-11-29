'use client';

import {useEffect, useRef, useState} from 'react';
import {SlidersHorizontal} from 'lucide-react';
import {Transport, usePlayback} from '../playback';
import {useVisiblePreviews} from '../preview-visibility';
import type {DocumentedComponent} from '../../../lib/catalog-types';
import RecordedPreview from './recorded-preview';
import styles from './detail.module.css';

export default function StudyPreview({item, preset, onChange}: {
  item:DocumentedComponent; preset?:string; onChange:(options:Record<string, unknown>) => void;
}) {
  const defaults = {...item.defaults, ...(preset && {preset})};
  const [props, setProps] = useState(defaults);
  const [draft, setDraft] = useState(JSON.stringify(defaults, null, 2));
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const customize = <button className={styles.customize} aria-expanded={customizing} onClick={() => setCustomizing(!customizing)}>
    <SlidersHorizontal size={14}/>Customize preview
  </button>;
  const [ready, setReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const selected = item.presets?.find(option => option.id === preset);
  const clip = selected?.clip ?? item.clip;
  const live = editing || !clip;
  const visible = useVisiblePreviews(stage);
  const playback = usePlayback(selected?.frames ?? item.frames, item.fps, item.posterFrame, true, live && ready && visible.length > 0);
  useEffect(() => {
    if (!live) return;
    function receive(event:MessageEvent) {
      if (event.origin === location.origin && event.source === iframe.current?.contentWindow && event.data?.type === 'study-ready') setReady(true);
    }
    window.addEventListener('message', receive);
    iframe.current?.contentWindow?.postMessage({type:'study-handshake'}, location.origin);
    return () => window.removeEventListener('message', receive);
  }, [live]);
  useEffect(() => {
    if (ready) iframe.current?.contentWindow?.postMessage({type:'seek', frame:playback.frame, props}, location.origin);
  }, [ready, playback.frame, props]);
  function apply() {
    try {
      const value = JSON.parse(draft);
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error();
      const next = {...value, ...(preset && {preset})};
      setProps(next);
      onChange(next);
      setEditing(true);
      setMessage('Properties applied.');
    } catch { setMessage('Enter a valid JSON object.'); }
  }
  return <>
    <div ref={stage}>{live ? <>
      <div className={styles.recordingScreen}><iframe ref={iframe} className={styles.stage} title={item.name + ' live preview'}
        src={'/registry/studies/player.html#id=' + item.id + (item.module?.includes('/presets/') ? '&presets=1' : '') + '&frame=0'}/></div>
      <Transport {...playback}/>{customize}
      {clip && <button className={styles.reset} onClick={() => {
        setProps(defaults); setDraft(JSON.stringify(defaults, null, 2)); onChange(defaults);
        setEditing(false); setReady(false); setMessage(''); playback.seek(0);
      }}>Reset to recording</button>}
    </> : <RecordedPreview name={item.name} src={clip} poster={!selected || selected === item.presets?.[0] ? item.poster : undefined} onInspect={() => setEditing(true)} tools={customize}/>}</div>
    <div className={styles.controls} hidden={!customizing}>
      <label>Component properties (JSON)<textarea rows={7} spellCheck={false} value={draft} onChange={e => setDraft(e.target.value)}/></label>
      <button className={styles.smallButton} onClick={apply}>Apply properties</button> <output role="status">{message}</output>
    </div>
  </>;
}
