'use client';
import type {SourceCredit, PreviewPreset} from '../../../lib/catalog-types';
import Link from 'next/link';
import {sourceLink} from '../../../lib/source-link.ts';
import { useEffect, useRef, useState } from 'react';
import { loadScene, moduleUrl, type MotionScene } from '../../../components/motion/scenes/index.ts';
import { usePlayback, Transport } from '../playback';
import PreviewDownload from '../../../components/preview-download';
import RecordedPreview from './recorded-preview';
import {installerSource} from '../../../lib/installer-source';
import InstallCommand from '../../../components/install-command';
import {useVisiblePreviews} from '../preview-visibility';
import styles from '../base44/player.module.css';

const labels: Record<string,string> = {
  previousWord:'Opening word beside the lead',
  records:'Record labels (one per line)', exitColor:'Wipe color',
  tableHeadings:'Table headings (one per line)', columnLabels:'Table columns (one per line)',
  feedbackRows:'Feedback rows (topic | count | priority)', impactRows:'Impact rows (topic | count | priority)',
  trendTitle:'Trend chart title', trendValues:'Trend values (one number per line)', period:'Reporting period', delta:'Period change',
  trendNotes:'Trend notes (label | value, up to two)', highlights:'Metric tiles (label | value, up to three)',
  ringTitle:'Ring chart title', ringSegments:'Ring segments (label | value, up to two)',
  barsTitle:'Bar chart title', bars:'Bars (label | value, one per line)', seriesColor:'Secondary chart color',
  actions:'Actions (one per line)', descriptions:'Step descriptions (one per line)', brand:'Brand name', symbol:'Custom symbol or initials',
  leftApp:'Left app name', centerApp:'Center app name', rightApp:'Right app name',
  leftServices:'Left app services (one per line)', centerServices:'Center app services (one per line)', rightServices:'Right app services (one per line)',
  brief:'Request message', permission:'Permission message ({service} inserts the service name)', initials:'Sender initials',
  headlineLines:'Headline (one line per row)', useCases:'Use cases (one per line)', emphasis:'Highlighted phrase', width:'Width', colorSpeed:'Color travel speed', highlight:'Highlight color', version: 'Version number', preset:'Preset', light:'Light color', base:'Base color', text: 'Text', lines: 'Agent lines', reply: 'Reply', hint: 'Suggestion',
  headline: 'Headline', heading: 'Heading', title: 'Document title', mention: 'Date mention',
  domains: 'Domains (one per line)', bookings: 'Reservations (one per line)', tasks: 'Tasks (one per line)',
  priorities: 'Task priorities (one per line)', members: 'Collaborators (one per line)',
  opening: 'Opening word', verb: 'Verb', result: 'Result', background: 'Background color',
  safeColor: 'Protected color', warningColor: 'Warning color', amplitude: 'Waveform amplitude',
  prompt: 'Music prompt', tracks: 'Track titles (one per line)', halo: 'Glow color',
  voice: 'Selected voice', voices: 'Voice list (one per line)', effects: 'Sound effects (one per line)',
  reviewers: 'Reviewer names (one per line)', comments: 'Review comments (one per line)', colors: 'Pin colors (one per line)',
  x: 'Center X', y: 'Center Y', radius: 'Radius',
  ink: 'Text color', orbColor: 'Orb color', orbLight: 'Orb highlight', accent: 'Accent color', rim: 'Ring color', edge: 'Edge color',
  services: 'Services (one per line)', active: 'Active label', connect: 'Connect label',
  name: 'Assistant name', status: 'Initial message', question: 'Follow-up question' };
const colors = new Set(['seriesColor','highlight','ink', 'orbColor', 'orbLight', 'accent', 'rim', 'edge', 'light', 'base', 'safeColor', 'warningColor', 'halo', 'background','exitColor']);

type PreviewProps = {id:string; sources:SourceCredit[]; clip:string; poster:string; presets?: PreviewPreset[]};

export default function ComponentPreview(props: PreviewProps) {
  const [scene, setScene] = useState<MotionScene | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadScene(props.id).then(result => { if (active) setScene(result); },
      () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [props.id]);
  if (!scene) return <><video controls poster={props.poster} src={props.clip} className={styles.stage}/>
    {failed && <p role="status">The editable module could not be loaded.</p>}</>;
  return <EditablePreview {...props} scene={scene}/>;
}

function EditablePreview({id, sources, clip, poster, presets = [], scene}: PreviewProps & {scene:MotionScene}) {
  const { component, defaults, draw, prepare } = scene;
  const [props, setProps] = useState(defaults);
  useEffect(()=>{
    const preset=new URLSearchParams(location.search).get('preset');
    const option=component.presets?.find(option=>option.id===preset);
    if(option && preset)setProps({...defaults,...option.defaults,preset});
  },[component,defaults]);
  const stage=useRef<HTMLDivElement | null>(null);
  const [editing,setEditing]=useState(false);
  const [editVersion,setEditVersion]=useState(0);
  const live=editing || !clip;
  const [status, setStatus] = useState('');
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [prepared, setPrepared] = useState<boolean | null>(null);
  const [code, setCode] = useState('');
  const request = useRef<Promise<string> | null>(null);
  async function loadSource() {
    request.current ??= installerSource(id).then(source => { setCode(source); return source; }).catch(error => {
      request.current = null;
      setStatus('Could not load the module. Try again.');
      throw error;
    });
    return request.current;
  }
  useEffect(() => {
    if (!live) return;
    let active = true;
    prepare?.().then(ok => { if (active) setPrepared(ok); });
    return () => { active = false; };
  }, [prepare,live]);
  const selectedPreset=component.presets?.find(option=>option.id===props.preset);
  const previewClip=presets?.find(option=>option.id===props.preset)?.clip || clip;
  const frames=selectedPreset?.frames ?? component.frames;
  const visible = useVisiblePreviews(stage);
  const playback = usePlayback(frames, component.fps, component.posterFrame, true, live && visible.length > 0 && (!prepare || prepared !== null));
  const { frame, seek } = playback;
  useEffect(() => {
    if (!live) return;
    if (component.typeface && prepared === null) return;
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(ctx.canvas.width / 640, ctx.canvas.height / 360);
    ctx.clearRect(0, 0, 640, 360);
    draw(ctx, frame / component.fps, props);
    ctx.restore();
  }, [draw, frame, props, component.fps, component.typeface, prepared, live]);

  async function copy(codeToCopy: string | (() => Promise<string>), message: string) {
    try {
      if (typeof codeToCopy === 'function' && globalThis.ClipboardItem && navigator.clipboard.write) {
        const blob = codeToCopy().then(source => new Blob([source], { type: 'text/plain' }));
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
      } else {
        await navigator.clipboard.writeText(typeof codeToCopy === 'function' ? await codeToCopy() : codeToCopy);
      }
      setStatus(message);
    } catch {
      setStatus('Clipboard access is unavailable. Download the module or select the code below.');
    }
  }
  function edit(key, value) {
    if (key !== 'preset') setEditing(true);
    const option=key==='preset' ? component.presets?.find(option=>option.id===value) : null;
    setProps(previous => {
      if (!option) return {...previous, [key]:value};
      const next = {...previous};
      for (const name of Object.keys(selectedPreset?.defaults ?? {})) {
        if (name in defaults) next[name] = defaults[name];
        else delete next[name];
      }
      return {...next, ...option.defaults, preset:value};
    });
    if(key==='preset'){
      const url=new URL(window.location.href);url.searchParams.set('preset',value);history.replaceState(history.state,'',url);if(live)playback.replay();
    }else seek(Math.min(frames-1,component.propertyFrames?.[key] ?? component.posterFrame));
  }
  const overrides = Object.fromEntries(Object.entries(props).filter(([key, value]) =>
    JSON.stringify(value) !== JSON.stringify(selectedPreset?.defaults?.[key] ?? defaults[key])));
  const usage = `import Clip from "@/components/betterframes/${id}";\n\nexport function Shot({ frame }: { frame: number }) {\n  return <Clip frame={frame}${Object.keys(overrides).length ? ' {...'+JSON.stringify(overrides,null,2)+'}' : ''} />;\n}`;
  return <>
    <div className={styles.grid}>
      <section aria-label="Component preview">
        <div ref={stage}>{live ? <><canvas className={styles.stage} ref={canvas} width="1280" height="720" role="img" aria-label={component.name + ' preview'}/>
        <Transport {...playback}/>
        {clip && <button type="button" onClick={()=>{
          setProps({...defaults,...selectedPreset?.defaults,...(selectedPreset && {preset:selectedPreset.id})});
          seek(0);setEditing(false);setEditVersion(version=>version+1);
        }}>Reset to recording</button>}</> : <RecordedPreview key={previewClip} name={component.name} src={previewClip} poster={poster}
          onInspect={()=>setEditing(true)}/>}</div>
      </section>
      <section className={styles.settings} aria-label="Editable properties">
        <dl className={styles.facts}>
          <dt>Type</dt><dd>{component.type}</dd>
          <dt>Category</dt><dd>{component.category}</dd>
          {component.typeface && <><dt>Typeface</dt><dd>{component.typeface}</dd></>}
          <dt>Appearance</dt><dd>{component.appearance?.join(', ')}</dd><dt>Editorial role</dt><dd>{component.roles?.join(', ')}</dd><dt>Motion</dt><dd>{component.motion.join(', ')}</dd>
          <dt>Duration</dt><dd>{(frames / component.fps).toFixed(2)} s · {component.fps} fps</dd>
          {sources.length
            ? sources.map(source => <div key={source.id} style={{display:'contents'}}><dt>Source film</dt><dd><Link className={styles.inlineLink} href={sourceLink({...source,...selectedPreset?.source},component.fps)}>{source.title}</Link>{source.company && ' · '+source.company}</dd></div>)
            : component.origin && <><dt>Origin</dt><dd>{component.origin}</dd></>}
        </dl>
        <h2>Customize</h2>
        {Object.entries(props).map(([key,value]) => <label key={key}>{labels[key] || key}
          {key === 'preset' && component.presets
            ? <select aria-label="Preset" value={value} onChange={e => edit(key, e.target.value)}>{presets.map(preset => <option key={preset.id} value={preset.id}>{preset.name} · {preset.tier==='pro'?'Pro':'Free'}</option>)}</select>
            : Array.isArray(value)
            ? <textarea rows={Math.min(6, value.length || 1)} value={value.join('\n')} onChange={e => edit(key, e.target.value.split('\n'))}/>
            : typeof value === 'number'
            ? <input type="number" step="any" key={editVersion} defaultValue={value} min={key === 'radius' ? 0 : undefined}
                onChange={e => { if (e.target.validity.valid && Number.isFinite(e.target.valueAsNumber)) edit(key, e.target.valueAsNumber); }}
                onBlur={e => { e.target.value = String(value); }}/>
            : <input type={colors.has(key) ? 'color' : 'text'} value={value} onChange={e => edit(key, e.target.value)}/>}
        </label>)}
      </section>
    </div>
    <section className={styles.code} aria-label="Use component">
      <h2>Use this component</h2>

      <InstallCommand id={id} className={styles.install} showSetup/>
      <p>The installer adds a React component that draws on a canvas. Pass the current frame to render your edits.</p>
      <div className={styles.actions}>
        <button onClick={() => copy(loadSource, 'Component code copied.')}>Copy TSX</button>
        <a download={id + '.mjs'} href={moduleUrl(id)}>Download browser module (.mjs)</a>
        {previewClip && <PreviewDownload url={previewClip} filename={id+'.mp4'}/>}
        <button onClick={() => copy(usage, 'Usage example copied.')}>Copy usage</button>
      </div>
      <output role="status">{status}</output>
      <pre>{usage}</pre>
      <details onToggle={e => { if (e.currentTarget.open) void loadSource().catch(() => {}); }}><summary>Installed React source (.tsx)</summary><pre>{code}</pre></details>
    </section>

  </>;
}
