import { paint as paintField, prepare as prepareField } from '../fluid/ripple.mjs';
export { prepareField as prepare };
import { sourceFilm } from '../base44/source.ts';
import { frameAt, valueAt } from './timing.ts';
import { glow, label } from './graphics.ts';

export const component = {
  effectsRenderer: 'vgpu / WebGPU',
  id: "ripple-text-reveal",
  name: "Ripple Text Reveal",
  category: "Text & Titles",
  type: "Word Reveal",
  description: "A headline appears one word at a time while soft concentric ripples expand behind it.",
  appearance: ["Restrained", "Gradient", "Soft lighting"],
  roles: ["Opening title", "Section title"],
  motion: ["Ripple", "Text reveal"],
  tags: ['glass ripple', 'fluid', "ripple", "rings", "kinetic type", "headline", "word build"],
  source: { ...sourceFilm, startFrame: 118, endFrame: 217 },
  fps: 60, frames: 100, posterFrame: 71,
};


export const defaults = { text: 'Everything you need', ink: '#181516', accent: '#dbc56c', rim: '#b8a1c4' };
function ring(ctx, radius, angle, opacity, accent, rim) {
  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.translate(320,180);
  ctx.rotate(angle);
  for (const [offset, stroke] of [[0, rim],[8, accent]]) {
    ctx.beginPath();
    for (let k = 0; k <= 90; k++) {
      const a = 2 * Math.PI * k / 90;
      const r = (radius+offset) * (1+.048*Math.cos(a*3+angle)+.035*Math.sin(a*4));
      const x = Math.cos(a)*r, y = Math.sin(a)*r;
      if (k === 0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.strokeStyle = stroke;
    ctx.shadowColor = stroke;
    ctx.shadowBlur = 4;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}
export function draw(ctx: CanvasRenderingContext2D, seconds: number, options: Partial<typeof defaults> = {}) {
  const { text, ink, accent, rim } = { ...defaults, ...options };
  const f = frameAt(seconds, component.frames, component.fps);
  ctx.save();
  if (!paintField(ctx, f, accent, rim, 0, 0, 640, 360)) {
    ctx.fillStyle = '#eddfe6'; ctx.fillRect(0,0,640,360);
    glow(ctx, 99, 15, 275, 218, '#fbe9dc');
    glow(ctx, 65, 315, 375, 275, '#f9e69e');
    ring(ctx,valueAt(f,[[0,40],[23,65],[42,106],[68,168],[99,246]]), f*.013, valueAt(f,[[0,.85],[33,.85],[67,.24],[99,.07]]),accent,rim);
    if (f >= 54) ring(ctx,valueAt(f,[[54,12],[63,24],[82,46],[99,73]]),-f*.019,.85,accent,rim);
  }
  const words = text.trim().split(/\s+/);
  const steps = f<26 ? 1 : f<42 ? 2 : f<55 ? 3 : 4;
  const line = words.slice(0, Math.ceil(words.length*steps/4)).join('  ');
  // Each incoming word shifts the existing line left for a single exposure.
  const travel = f === 25 ? 47 : f === 41 ? 33 : f === 54 ? 66 : 0;
  if (travel) {
    ctx.globalAlpha *= 0.13;
    for (let sample = 0; sample < 10; sample++) {
      label(ctx, line, 320 - travel*sample/9, 180, 36, ink, 'center', 350, 604);
    }
  } else {
    label(ctx, line, 320, 180, 36, ink, 'center', 350, 604);
  }
  ctx.restore();
}
