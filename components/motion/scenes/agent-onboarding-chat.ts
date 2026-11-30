export { prepare } from '../fluid/orb.mjs';
import { sourceFilm } from '../base44/source.ts';
import { drawOrb } from '../base44/orb.ts';
import { drawDialogue } from '../base44/parts.ts';
import { frameAt, typedAt, valueAt } from './timing.ts';

export const component = {
  effectsRenderer: 'vgpu / WebGPU',
  id: 'agent-onboarding-chat', name: "Agent Onboarding Chat", category: 'Agents & Prompts', type: 'Conversation',
  description: "An AI assistant asks what to call itself. The conversation scrolls up as the user's reply arrives.",
  appearance: ["Restrained", "Minimal"],
  roles: ["UI walkthrough", "Workflow step"],
  motion: ["Slide"],
  tags: ['liquid orb', 'fluid', 'chat', 'conversation', 'dialogue', 'onboarding', 'reply', 'avatar'],
  source: { ...sourceFilm, startFrame: 287, endFrame: 400 },
  fps: 60, frames: 114, posterFrame: 83,
};
export const defaults = {
  lines: ['Hey, I’m your agent,', 'what would you like to call me?'],
  reply: 'Let’s go with Lordy!', ink: '#101010', orbColor: '#ff8900', orbLight: '#fff328',
};
const positions = [[0,217],[3,217],[4,216],[5,211],[6,203],[7,197],[9,191],[12,187],[17,185]];
const lift = [[51,0],[52,1],[53,3],[54,8],[55,17],[56,26],[57,31],[58,36],[61,43],[65,48],[70,51],[103,51],[108,54],[111,59],[112,63],[113,69]];

export function draw(ctx: CanvasRenderingContext2D, seconds: number, options: Partial<typeof defaults> = {}) {
  const f = frameAt(seconds, component.frames, component.fps);
  const { lines, reply, ink, orbColor, orbLight } = { ...defaults, ...options };
  const x = valueAt(f, positions);
  const dy = valueAt(f, lift);
  if (f < 113) drawOrb(ctx, { x: x - 28, y: 164 - dy, radius: 13, seconds: (f + 63) / 60, warm: orbColor, light: orbLight });
  drawDialogue(ctx, { x, baseline: 180 - dy, lines, reply,
    lastLineProgress: typedAt(f, [[0,19],[5,22],[7,27],[10,31]], 31),
    replyX: 320, replyBaseline: valueAt(f, [[55,229],[57,221],[61,212],[69,207],[103,207],[109,203],[113,189]]),
    replyOpacity: valueAt(f, [[55,0],[56,.51],[58,.78],[63,1]]), color: ink });
}
