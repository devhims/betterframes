'use client';
import type {ComponentEntry} from '../../../lib/catalog-types';
import {useEffect, useState} from 'react';
import {sourceLink} from '../../../lib/source-link';
import RecordedPreview from './recorded-preview';
import styles from '../base44/player.module.css';

export default function ProPreview({item}: {item:ComponentEntry}) {
  const [presetId, setPresetId] = useState(item.presets?.[0]?.id);
  useEffect(() => {
    const readPreset = () => {
      const id = new URLSearchParams(location.search).get('preset');
      setPresetId(item.presets?.find(p => p.id === id)?.id ?? item.presets?.[0]?.id);
    };
    readPreset();
    window.addEventListener('popstate', readPreset);
    return () => window.removeEventListener('popstate', readPreset);
  }, [item.presets]);
  const preset = item.presets?.find(p => p.id === presetId);
  function selectPreset(id: string) {
    setPresetId(id);
    const url = new URL(location.href);
    url.searchParams.set('preset',id);
    history.replaceState(history.state,'',url);
  }
  return <div className={styles.grid}>
    <section aria-label="Component preview">
      <RecordedPreview key={presetId ?? item.id} name={item.name} src={preset?.clip ?? item.clip}
        poster={preset && preset !== item.presets?.[0] ? undefined : item.poster}/>
    </section>
    <section className={styles.settings} aria-label="Component details">
      {item.presets && <label>Preset<select value={presetId} onChange={e => selectPreset(e.target.value)}>
        {item.presets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select></label>}
      <dl className={styles.facts}>
        <dt>Type</dt><dd>{item.type}</dd><dt>Category</dt><dd>{item.category}</dd>
        <dt>Appearance</dt><dd>{item.appearance.join(', ')}</dd>
        <dt>Editorial role</dt><dd>{item.roles.join(', ')}</dd>
        <dt>Motion</dt><dd>{item.motion.join(', ')}</dd>
        <dt>Duration</dt><dd>{((preset?.frames ?? item.frames) / item.fps).toFixed(2)} s</dd>
        {item.sources.map(s => <div key={s.id} style={{display:'contents'}}>
          <dt>{item.edition === 'Source-themed primitive' ? 'Visual reference' : 'Source'}</dt>
          <dd><a className={styles.inlineLink} href={sourceLink(preset?.source && s.id === item.source?.id ? {...s,...preset.source} : s,item.fps)}>{s.title}</a>{s.company && ' · '+s.company}</dd>
        </div>)}
        {!item.sources.length && item.origin && <><dt>Origin</dt><dd>{item.origin}</dd></>}
        {item.motionReview && <><dt>Motion review</dt><dd><a className={styles.inlineLink} href={item.motionReview.href}>{item.motionReview.status}</a></dd></>}
      </dl>
    </section>
  </div>;
}
