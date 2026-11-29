'use client';

import {useEffect, useRef, useState} from 'react';
import type {DocumentedComponent} from '../../../lib/catalog-types';
import {loadScene, type MotionScene} from '../../../components/motion/scenes/index';
import {SlidersHorizontal} from 'lucide-react';
import {Transport, usePlayback} from '../playback';
import {useVisiblePreviews} from '../preview-visibility';
import RecordedPreview from './recorded-preview';
import styles from './detail.module.css';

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

type PreviewProps = {item:DocumentedComponent; preset?:string; onChange:(options:Record<string, unknown>) => void};

export default function ComponentPreview(props: PreviewProps) {
  const [scene, setScene] = useState<MotionScene | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadScene(props.item.id).then(result => { if (active) setScene(result); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [props.item.id]);
  if (!scene) return <><RecordedPreview name={props.item.name} src={props.item.clip} poster={props.item.poster}/>
    {failed && <p role="status">The editable renderer could not be loaded.</p>}</>;
  return <CanvasEditor {...props} scene={scene}/>;
}

function CanvasEditor({item, preset, onChange, scene}: PreviewProps & {scene:MotionScene}) {
  const {component, defaults, draw, prepare} = scene;
  const option = component.presets?.find(option => option.id === preset);
  const initial = {...defaults, ...option?.defaults};
  const [props, setProps] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const customize = <button className={styles.customize} aria-expanded={customizing} onClick={() => setCustomizing(!customizing)}>
    <SlidersHorizontal size={14}/>Customize preview
  </button>;
  const [prepared, setPrepared] = useState(!prepare);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const clip = item.presets?.find(p => p.id === preset)?.clip ?? item.clip;
  const live = editing || !clip;
  const visible = useVisiblePreviews(stage);
  const frames = option?.frames ?? component.frames;
  const playback = usePlayback(frames, component.fps, component.posterFrame, true, live && prepared && visible.length > 0);
  useEffect(() => {
    onChange({...defaults, ...option?.defaults});
  }, [defaults, option, onChange]);
  useEffect(() => {
    if (!live || !prepare) return;
    let active = true;
    prepare().then(() => { if (active) setPrepared(true); });
    return () => { active = false; };
  }, [prepare, live]);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!live || !ctx || (component.typeface && !prepared)) return;
    ctx.save();
    ctx.scale(ctx.canvas.width / 640, ctx.canvas.height / 360);
    ctx.clearRect(0, 0, 640, 360);
    draw(ctx, playback.frame / component.fps, props);
    ctx.restore();
  }, [draw, playback.frame, props, component, prepared, live]);
  function edit(key:string, value:string | string[] | number) {
    const next = {...props, [key]:value};
    setProps(next); onChange(next); setEditing(true);
    playback.seek(Math.min(frames - 1, component.propertyFrames?.[key] ?? component.posterFrame));
  }
  return <>
    <div ref={stage}>{live ? <>
      <div className={styles.recordingScreen}><canvas className={styles.stage} ref={canvas} width={1280} height={720} role="img" aria-label={component.name + ' preview'}/></div>
      <Transport {...playback}/>{customize}
      {clip && <button className={styles.reset} onClick={() => {
        setProps(initial); onChange(initial); playback.seek(0); setEditing(false);
      }}>Reset to recording</button>}
    </> : <RecordedPreview name={item.name} src={clip} poster={clip === item.clip ? item.poster : undefined} onInspect={() => setEditing(true)} tools={customize}/>}</div>
    <div className={styles.controls} hidden={!customizing}><div className={styles.fields}>
      {Object.entries(props).filter(([key]) => key !== 'preset').map(([key, value]) => <label key={key}>{labels[key] ?? key}
        {Array.isArray(value) ? <textarea rows={Math.min(5, value.length || 1)} value={value.join('\n')} onChange={e => edit(key, e.target.value.split('\n'))}/>
        : typeof value === 'number' ? <input type="number" step="any" value={value} min={key === 'radius' ? 0 : undefined}
          onChange={e => { if (e.target.validity.valid && Number.isFinite(e.target.valueAsNumber)) edit(key, e.target.valueAsNumber); }}/>
        : <input type={colors.has(key) && /^#[a-f\d]{6}$/i.test(value) ? 'color' : 'text'} value={value} onChange={e => edit(key, e.target.value)}/>}
      </label>)}
    </div></div>
  </>;
}
