import * as naming from '../scenes/naming-exchange.ts';
import * as prompt from '../scenes/connect-prompt.ts';

// The opening shot is shown from the rendered film. The other shots remain editable.
const shots = [naming, prompt];
export const fps = 60;
export const firstSourceFrame = 218;
const greetingLength = naming.component.source.startFrame - firstSourceFrame;
export const frameCount = greetingLength + shots.reduce((total, { component }) => total + component.source.endFrame - component.source.startFrame + 1, 0);
export const chapters = [{id:"orb-greeting",name:"AI Orb Greeting",frame:0,hold:60}, ...shots.map(({ component }) => {
  const frame = component.source.startFrame - firstSourceFrame;
  return { id: component.id, name: component.name, frame, hold: frame + component.posterFrame };
})];
export const defaultCopy = {
  lines: naming.defaults.lines, reply: naming.defaults.reply,
  prompt: prompt.defaults.text, hint: prompt.defaults.hint,
};

export function drawBase44Frame(ctx: CanvasRenderingContext2D, frame: number, options: {copy?: Partial<typeof defaultCopy>; background?: string; orbColor?: string} = {}) {
  const f = Math.max(0, Math.min(frameCount - 1, Math.floor(frame)));
  const index = chapters.findLastIndex(chapter => chapter.frame <= f);
  if (index === 0) return;
  const shot = shots[index - 1];
  const copy = { ...defaultCopy, ...options.copy };
  const props = { ...shot.defaults, sourceEdit: true, ...options, ...copy,
    text: copy.prompt };
  ctx.save();
  ctx.scale(ctx.canvas.width / 640, ctx.canvas.height / 360);
  ctx.fillStyle = options.background || '#cbcbcb';
  ctx.fillRect(0, 0, 640, 360);
  shot.draw(ctx, (f - chapters[index].frame) / fps, props);
  ctx.restore();
}
