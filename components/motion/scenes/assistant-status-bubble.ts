import { paint as paintField, prepare as prepareField } from '../fluid/status.mjs';
import { prepare as prepareOrb } from '../fluid/orb.mjs';
export const prepare = async () => (await Promise.all([prepareField(), prepareOrb()])).every(Boolean);
import { sourceFilm } from '../base44/source.ts';
import { frameAt, valueAt } from './timing.ts';
import { drawOrb } from '../base44/orb.ts';
import { box, glow, label } from './graphics.ts';

export const component = {
  effectsRenderer: 'vgpu / WebGPU',
  id: "assistant-status-bubble",
  name: "Assistant Status Bubble",
  category: "Agents & Prompts",
  type: "Status message",
  description: "A compact connection badge expands into a chat bubble with a follow-up question.",
  appearance: ["Light UI", "Soft lighting"],
  roles: ["Status feedback"],
  motion: ["Expand"],
  tags: ['plume', 'fluid', "agent", "confirmation", "bubble", "gradient", "question", "status"],
  source: { ...sourceFilm, startFrame: 668, endFrame: 803 },
  fps: 60, frames: 136, posterFrame: 90,
};


export const defaults = { name: 'Lordy', status: 'All Connected', question: 'What would you like to do next?', ink: '#191919', accent: '#b6a4d6' };
export function draw(ctx: CanvasRenderingContext2D, seconds: number, options: Partial<typeof defaults> = {}) {
  const { name,status,question,ink,accent } = { ...defaults, ...options };
  const f = frameAt(seconds,component.frames,component.fps);
  ctx.save();
  if (!paintField(ctx, f, accent, '#e69652', 0, 0, 640, 360)) {
    const sky = ctx.createLinearGradient(0,30,0,182);
    sky.addColorStop(0,'#cbcbcb'); sky.addColorStop(.55,'#c7bdcf'); sky.addColorStop(1,'#99bddb');
    ctx.fillStyle=sky; ctx.fillRect(0,0,640,180);
    glow(ctx,320,147,310,96,accent);
    ctx.fillStyle='#cdcbca'; ctx.fillRect(0,180,640,180);
    glow(ctx,320,180,250,40,'#d6bcd6');
    glow(ctx,85,390,280,110,'#dfad85'); glow(ctx,582,393,270,118,'#e0b28e');
    if (f > 108) {
      ctx.save();
      ctx.globalAlpha *= valueAt(f,[[108,0],[125,.7],[135,1]]);
      glow(ctx,130,177,95,28,'#de9051');
      glow(ctx,489,192,82,34,'#ec9d4a');
      ctx.restore();
    }
  }
  const swap = valueAt(f,[[55,0],[57,.4],[60,1]]);
  ctx.font='400 12px "Helvetica Neue", Arial, sans-serif';
  const initialWidth=Math.min(550,Math.max(108,ctx.measureText(status).width+25));
  const finalWidth=Math.min(550,Math.max(140,ctx.measureText(question).width+22));
  const width=initialWidth+(finalWidth-initialWidth)*swap, left=320-width/2;
  drawOrb(ctx,{x:left+4,y:156,radius:8,seconds:f/60});
  label(ctx,name,left+18,155,16,'#ffffff','left',350,480);
  box(ctx,left,173,width,27,8,'#ffffff');
  label(ctx,swap<.5?status:question,320,187,12,ink,'center',400,width-14);
  ctx.restore();
}
