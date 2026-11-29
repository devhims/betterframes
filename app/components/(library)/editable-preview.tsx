'use client';

import {useEffect, useRef, useState} from 'react';
import type {DocumentedComponent} from '../../../lib/catalog-types';
import {drawTypedLine} from '../../../components/motion/base44/parts';
import {Transport, usePlayback} from '../playback';
import {useVisiblePreviews} from '../preview-visibility';
import type {PreviewLayout, PreviewValues} from './preview-controls';
import styles from './detail.module.css';

function paint(canvas:HTMLCanvasElement, atlas:ImageBitmap, frame:number, layout:PreviewLayout, values:PreviewValues) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(canvas.width / 640, 0, 0, canvas.height / 360, 0, 0);
  ctx.fillStyle = '#cbcbcb';
  ctx.fillRect(0, 0, 640, 360);
  const [tw,th,columns,stride] = layout.tile;
  const [x,y,w,h] = layout.rect;
  const scale = layout.scale ? Number(values[layout.scale.key]) / layout.scale.base : 1;
  const left = x + w * (1 - scale) / 2, top = y + h * (1 - scale) / 2;
  const index = Math.floor(frame / stride);
  if (scale > 0) {
    if (layout.tint) {
      ctx.fillStyle = String(values[layout.tint]);
      ctx.fillRect(left,top,w*scale,h*scale);
    }
    ctx.drawImage(atlas,index % columns * tw,Math.floor(index / columns) * th,tw,th,left,top,w*scale,h*scale);
  }
  const line = layout.line;
  if (!line) return;
  const text = String(values.text);
  const progress = line.cues.filter(cue => frame >= cue).length / line.cues.length;
  ctx.font = '300 ' + line.size + 'px Arial';
  const size = line.size * Math.min(1,line.width / Math.max(1,ctx.measureText(text).width));
  drawTypedLine(ctx,{text, size, progress, baseline:line.baseline, tracking:line.tracking,
    x:line.x + (line.drift ? Math.max(0,line.drift[0] - frame) * line.drift[1] : 0),
    color:line.ink ? String(values[line.ink]) : '#101010', caret:frame < (line.caretUntil ?? 0),
    caretHeight:line.caretHeight, caretGap:line.caretGap});
}

export default function EditablePreview({item, layout, atlas, onChange}: {
  item:DocumentedComponent; layout:PreviewLayout; atlas:ImageBitmap; onChange:(values:PreviewValues) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const visible = useVisiblePreviews(stage);
  const [values,setValues] = useState<PreviewValues>(() => Object.fromEntries(layout.fields.map(f => [f.key,f.initial])));
  const playback = usePlayback(item.frames, item.fps, item.frames - 1, true, visible);
  useEffect(() => {
    if (canvas.current) paint(canvas.current, atlas, playback.frame, layout, values);
  }, [atlas, playback.frame, layout, values]);

  function edit(key:string, value:string | number) {
    const next = {...values, [key]:value};
    setValues(next);
    onChange(next);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) playback.seek(item.frames - 1);
    else playback.replay();
  }

  return <>
    <div ref={stage} className={styles.recordingScreen}>
      <canvas className={styles.stage} ref={canvas} width={1280} height={720}
        role="img" aria-label={[item.name + ' preview', values.text].filter(Boolean).join(': ')}/>
    </div>
    <Transport {...playback}/>
    <div className={styles.controls}><div className={styles.fields}>
      {layout.fields.map(field => <label key={field.key}>{field.label}
        {field.type === 'range' ? <>
          <input type="range" min={field.min} max={field.max} value={values[field.key]} aria-label={field.label}
            onChange={e => edit(field.key, e.target.valueAsNumber)}/>
          <output>{values[field.key]} px</output>
        </> : <input type={field.type} value={values[field.key]} onChange={e => edit(field.key, e.target.value)}/>}
      </label>)}
    </div></div>
  </>;
}
