'use client';
import { useEffect, useRef, useState } from 'react';
import { usePlayback, Transport } from '../playback';
import { sourceLink } from '../../../lib/source-link';
import PreviewDownload from '../../../components/preview-download';
import RecordedPreview from './recorded-preview';
import InstallCommand from '../../../components/install-command';
import {useVisiblePreviews} from '../preview-visibility';
import styles from '../base44/player.module.css';

export default function StudyPreview({ item }) {
  const iframe=useRef<HTMLIFrameElement | null>(null);
  const stage=useRef<HTMLDivElement | null>(null);
  const [editing,setEditing]=useState(false);
  const [ready,setReady]=useState(false), [status,setStatus]=useState(''), [code,setCode]=useState('');
  const [props,setProps]=useState(item.defaults), [draft,setDraft]=useState(JSON.stringify(item.defaults,null,2));
  useEffect(()=>{
    const preset=new URLSearchParams(location.search).get('preset');
    if(item.presets?.some(option=>option.id===preset)){
      const next={...item.defaults,preset};setProps(next);setDraft(JSON.stringify(next,null,2));
    }
  },[item]);
  const selectedPreset=item.presets?.find(p=>p.id===props.preset);
  const clip=selectedPreset?.clip ?? item.clip;
  const live=editing || !clip;
  const visible = useVisiblePreviews(stage);
  const playback=usePlayback(item.frames,item.fps,item.posterFrame,true, live && ready && visible.length > 0);
  useEffect(()=>{
    if (!live) return;
    function receive(event){if(event.origin===location.origin && event.source===iframe.current?.contentWindow && event.data?.type==='study-ready')setReady(true);}
    window.addEventListener('message',receive);
    iframe.current?.contentWindow?.postMessage({type:'study-handshake'},location.origin);
    return ()=>window.removeEventListener('message',receive);
  },[live]);
  useEffect(()=>{if(ready)iframe.current?.contentWindow?.postMessage({type:'seek',frame:playback.frame,props},location.origin);},[ready,playback.frame,props]);
  async function load(){
    if(code)return code;
    const response=await fetch(item.module);
    if(!response.ok)throw Error('Module unavailable');
    const text=await response.text();setCode(text);return text;
  }
  async function copy(){
    try{
      if(window.ClipboardItem && navigator.clipboard.write) await navigator.clipboard.write([new ClipboardItem({'text/plain':load().then(text=>new Blob([text],{type:'text/plain'}))})]);
      else await navigator.clipboard.writeText(await load());
      setStatus('Component code copied.');
    }catch{setStatus('Use the module download or select the source below.');}
  }
  function apply(){try{const value=JSON.parse(draft);if(!value||typeof value!=='object'||Array.isArray(value))throw Error();setProps(value);setEditing(true);setStatus('Properties applied.');}catch{setStatus('Enter a valid JSON object.');}}
  function watchRecording() {
    const next={...item.defaults, ...(selectedPreset && {preset:selectedPreset.id})};
    setProps(next); setDraft(JSON.stringify(next,null,2)); setEditing(false); setReady(false);
    playback.seek(0);
  }
  const changed=Object.fromEntries(Object.entries(props).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(item.defaults[k])));
  const usage='import Clip'+(item.initialize?', { prepare }':'')+' from "./'+item.id+'.mjs";\n'+(item.initialize?'await prepare();\n':'')+'\nexport function Shot({ frame }) {\n  return <Clip frame={frame}'+(Object.keys(changed).length?' {...'+JSON.stringify(changed,null,2)+'}':'')+' />;\n}';
  return <>
    <div className={styles.grid}><section aria-label="Component preview">
      <div ref={stage}>{live ? <><iframe ref={iframe} title={item.name+' live preview'} src={'/registry/studies/player.html#id='+item.id+(item.presets?'&presets=1':'')+'&frame=0'} className={styles.stage} style={{aspectRatio:'16/9',border:0}}/>
      <Transport {...playback}/>
      {clip && <button type="button" onClick={watchRecording}>Reset to recording</button>}</>
        : <RecordedPreview key={clip} name={item.name} src={clip} poster={selectedPreset && selectedPreset.id !== item.defaults.preset ? undefined : item.poster} onInspect={()=>setEditing(true)}/>}</div>
    </section><section className={styles.settings}>
      <dl className={styles.facts}><dt>Type</dt><dd>{item.type}</dd><dt>Category</dt><dd>{item.category}</dd><dt>Appearance</dt><dd>{item.appearance?.join(', ')}</dd><dt>Editorial role</dt><dd>{item.roles?.join(', ')}</dd><dt>Motion</dt><dd>{item.motion?.join(', ')}</dd><dt>Renderer</dt><dd>{item.runtime}{item.effectsRenderer && " + vgpu"}</dd><dt>Edition</dt><dd>{item.edition}</dd><dt>Duration</dt><dd>{(item.frames/item.fps).toFixed(2)} s · {item.fps} fps</dd>
        {item.origin && <><dt>Origin</dt><dd>{item.origin}</dd></>}
         {item.motionReview && <><dt>Motion review</dt><dd><a href={item.motionReview.href} className={styles.inlineLink}>{item.motionReview.status}</a></dd></>}
        {item.sources.map((s,i)=><div key={i} style={{display:'contents'}}><dt>{s.reference ? 'Reference' : item.edition==='Source-themed primitive' ? 'Visual reference' : 'Source'}</dt><dd><a className={styles.inlineLink} href={sourceLink(s,item.fps)}>{s.title}</a>{s.company && ' · '+s.company}{s.endSeconds!=null ? ' · '+s.startSeconds.toFixed(2)+' s' : s.sampleSeconds != null ? ' · frame at '+s.sampleSeconds+' s' : s.reference ? ' · source code' : ' · time unverified'}</dd></div>)}</dl>
      {item.presets&&<label>Preset<select aria-label="Preset" value={props.preset??item.defaults.preset} onChange={e=>{
        const next={...props,preset:e.target.value};setProps(next);setDraft(JSON.stringify(next,null,2));if(live)playback.replay();
        const url=new URL(window.location.href);url.searchParams.set('preset',next.preset);history.replaceState(history.state,'',url);
      }}>{item.presets.map(option=><option key={option.id} value={option.id}>{option.name} · {option.tier==='pro'?'Pro':'Free'}</option>)}</select></label>}
      <label>Component properties<textarea rows={8} spellCheck={false} value={draft} onChange={e=>setDraft(e.target.value)}/></label><button onClick={apply}>Apply properties</button>
    </section></div>
    <section className={styles.code}><h2>Use this component</h2>
      <InstallCommand id={item.id} className={styles.install} showSetup/>
<p>{item.peers.length > 1 ? 'Adds ' + item.peers.filter(peer => peer !== 'react').join(' and ') + ' to your React app.' : 'Uses your app’s existing React installation.'} Pass a zero-based frame at {item.fps} fps.{item.assets?' For the supplied artwork and fonts, extract the assets into your public directory.':''}</p>
      <div className={styles.actions}><button onClick={copy}>Copy component code</button><a href={item.module} download>Download .mjs</a>{clip&&<PreviewDownload url={clip} filename={item.id+(selectedPreset ? '--'+selectedPreset.id : '')+'.mp4'}/>}{item.assets&&<a href={item.assets} download>Download assets</a>}<button onClick={()=>navigator.clipboard.writeText(usage).then(()=>setStatus('Usage copied.'),()=>setStatus('Select the usage example below.'))}>Copy usage</button></div>
      <output role="status">{status}</output><pre>{usage}</pre><details onToggle={e=>{if(e.currentTarget.open)load().catch(()=>setStatus('Could not load the module.'));}}><summary>Component source</summary><pre>{code}</pre></details>
    </section></>;
}
