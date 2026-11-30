export const component = {
  "id": "writing-persona-picker",
  "name": "Writing Persona Picker",
  "category": "Agents & Prompts",
  "type": "Persona selection",
  "description": "A pointer moves through four illustrated author profiles, highlighting the voice and tone of each one.",
  appearance: ["Illustrated", "Light UI"],
  roles: ["Feature demo", "UI walkthrough"],
  motion: ["Cursor movement", "Highlight"],
  "tags": [
    "writing",
    "voice",
    "persona",
    "profiles",
    "hover"
  ],
  "source": {
    "id": "QoI7QEvAljo",
    "film": "Grammarly Humanizer",
    "creator": "Grammarly",
    "page": "/film/QoI7QEvAljo/",
    "video": "https://www.youtube.com/watch?v=QoI7QEvAljo",
    "startFrame": 921,
    "endFrame": 1070,
    "startSeconds": 30.7,
    "endSeconds": 35.7
  },
  "fps": 30,
  "frames": 150,
  "posterFrame": 90
};

import { box } from './graphics.ts';
import { keys, pointer, text, wash } from './shot-graphics.ts';
import { portrait } from '../studies/voice-portraits.ts';

export const defaults = {
  voices: ['The Everyday Voice', 'The Executive', 'The Scholar', 'The Precisionist'],
  traits: ['Natural · Balanced · Clear', 'Formal · Confident · Assertive', 'Formal · Precise · Objective', 'Concise · Efficient · Crisp'],
  accent: '#0f795e',
};

export function draw(ctx: CanvasRenderingContext2D, seconds: number, options: Partial<typeof defaults> = {}) {
  const props = { ...defaults, ...options };
  const f = seconds * component.fps;
  wash(ctx, '#9ccff3', '#9c40d4');
  box(ctx, 0, -8, 474, 380, 4, '#dddeef');
  box(ctx, 0, -8, 463, 380, 4, '#fff');
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 206, 360);
  ctx.clip();
  ['an update on the','final furniture to','','things that a few more', 'would greatly improve','members spending','and enhance','','—with','and clean lines—at a','price.','','forward with this'].forEach((s,i) =>
    text(ctx,s,-8,46+i*25,16,'#dedede'));
  ctx.restore();
  box(ctx, 206, 0, 1, 360, 0, '#eee');
  box(ctx, 217, -19, 197, 42, 7, '#f6f6f6');
  box(ctx, 219, -19, 193, 39, 6, '#fff');
  text(ctx, '＋   Create my voice', 228, 6, 10, '#3f61a9');
  text(ctx, 'Adopt a voice', 218, 45, 8, '#777');
  const y = keys(f, [[0,226],[8,95],[24,100],[31,158],[55,161],[70,222],[94,222],[106,276],[149,281]]);
  props.voices.slice(0,4).forEach((voice,i) => {
    const top = 58 + i * 61;
    box(ctx, 218, top, 195, 53, 7, '#efefef');
    box(ctx, 219, top+1, 193, 51, 6, y>=top && y<top+54 ? '#eaeaea':'#fff');
    ctx.save();
    ctx.beginPath(); ctx.arc(244,top+26,17,0,Math.PI*2); ctx.clip();
    portrait(ctx,i,225,top+7,38,38);
    ctx.restore();
    text(ctx,voice,271,top+19,10,'#161616','left',550);
    text(ctx,props.traits[i] || '',271,top+34,8.7,'#686868');
  });
  box(ctx, 428, 20, 27, 280, 8, '#fafafa');
  ['✦','G','✚','◧','♙','♟','⊞','❞','✿','▦'].forEach((icon,i) =>
    text(ctx,icon,443,34+28*i,14,props.accent,'center',700));
  pointer(ctx, keys(f,[[0,355],[9,323],[145,324]]), y, .95);
}
