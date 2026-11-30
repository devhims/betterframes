import { sourceFilm } from '../base44/source.ts';
import { drawPrompt } from '../base44/parts.ts';
import { frameAt, typedAt, valueAt } from './timing.ts';

export const component = {
  id: 'integration-command-input', name: "Integration Command Input", category: 'Agents & Prompts', type: 'Prompt input',
  description: "A connection command types into a moving prompt field with an insertion caret and a suggested completion.",
  appearance: ["Minimal", "Light UI"],
  roles: ["Feature demo", "Workflow step"],
  motion: ["Typewriter", "Slide"],
  tags: ['prompt', 'command', 'input', 'composer', 'typing', 'caret', 'suggestion'],
  source: { ...sourceFilm, startFrame: 401, endFrame: 471 },
  fps: 60, frames: 124, posterFrame: 49,
};
export const defaults = { text: 'Connect with Slack', hint: 'Contact LordyVisuals for explainer videos', ink: '#101010' };
const panelX = [[0,194],[17,194],[23,193],[31,190],[39,185],[47,177],[51,171],[55,163],[59,154],[63,141],[66,128],[68,117],[69,109],[70,99]];
const panelY = [[0,155],[1,150],[3,143],[7,136],[11,133],[17,131.5]];
const cues = [[0,4],[1,5],[4,6],[8,7],[12,8],[15,9],[19,10],[23,11],[26,12],[30,13],[34,14],[37,15],[41,16],[44,17],[48,18]];

export function draw(ctx: CanvasRenderingContext2D, seconds: number, options: Partial<typeof defaults> & {sourceEdit?: boolean} = {}) {
  const f = frameAt(seconds, component.frames, component.fps);
  const { text, hint, ink } = { ...defaults, ...options };
  drawPrompt(ctx, { x: valueAt(options.sourceEdit ? f : Math.min(f, 49), panelX), y: valueAt(f, panelY), text, hint,
    progress: options.sourceEdit ? typedAt(f, cues, 18) : typedAt(f - 10, cues, 18), caret: f < 60, color: ink });
}
