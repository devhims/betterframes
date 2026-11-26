'use client';
import {useEffect, useRef, useState} from 'react';

export default function TimelineReview({rows,presets}) {
  const video = useRef<HTMLVideoElement | null>(null);
  const pending = useRef<{frame:number; play:boolean} | null>(null);
  const [row,setRow] = useState(rows[0]);
  const [query,setQuery] = useState('');
  const key = entry => entry.key || entry.id;
  function seek(frame,play=false) {
    const el = video.current;
    if (!el?.readyState) { pending.current = {frame,play}; return; }
    el.currentTime = (frame + .1) / 24;
    if (play) el.play().catch(()=>{}); else el.pause();
  }
  useEffect(() => {
    function readHash() {
      const entry = rows.find(r => key(r) === location.hash.slice(1));
      if (entry) { setRow(entry); seek(entry.start); }
    }
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange',readHash);
  }, [rows]);
  function choose(entry) {
    setRow(entry);
    history.replaceState(history.state,'','#'+key(entry));
    seek(entry.start);
  }
  const visible = rows.filter(r => [r.name,r.film,r.id].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const movie = presets ? 'field-notes-presets' : 'atlas-catalog-reuse';
  return <div className="review-layout">
    <section>
      <video ref={video} controls playsInline preload="metadata" src={'/component-review/'+movie+'.mp4'}
        aria-label={presets ? 'Field Notes Press' : 'Atlas Editions'}
        onLoadedMetadata={()=>{if (pending.current) {const {frame,play}=pending.current;pending.current=null;seek(frame,play);}}}
        onTimeUpdate={()=>{const el=video.current;if (el && !el.paused) {const f=Math.floor(el.currentTime*24);const active=rows.find(r=>r.start<=f && f<r.end);if(active)setRow(active);}}}/>
      <h2>{row.name}{presets ? ' · '+row.preset : ''}</h2>
      <p>{row.chapter} · {(row.start/24).toFixed(2)}–{(row.end/24).toFixed(2)} s</p>
      {row.description && <p>{row.description}</p>}{row.finding && <p>{row.finding}</p>}
      <div className="review-links"><button onClick={()=>seek(Math.max(0,row.start-12),true)}>Play through the cut</button><button onClick={()=>seek(row.end-1)}>Inspect last frame</button>
        <a href={'/components/'+row.id+'/'+(presets ? '?preset='+row.look : '')}>Open component</a></div>
      <details><summary>Test inputs</summary><pre>{JSON.stringify(row.inputs,null,2)}</pre></details>
    </section>
    <aside>
      {presets ? <label>Jump to a preset<select value={key(row)} onChange={e=>choose(rows.find(r=>key(r)===e.target.value))}>
        {rows.map(r=><option key={key(r)} id={key(r)} value={key(r)}>{r.name} · {r.preset}</option>)}</select></label> :
        <><label>Find a tested component<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <small aria-live="polite">{visible.length} of {rows.length} components</small>
          <ul>{visible.map(r=><li key={r.id} id={r.id}><a href={'#'+r.id} aria-current={row===r ? 'true' : undefined} onClick={e=>{e.preventDefault();choose(r);}}>{r.name}</a></li>)}</ul></>}
    </aside>
  </div>;
}
