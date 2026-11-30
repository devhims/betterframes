import registry from '../../../public/registry/index.json' with {type:'json'};
import type {MotionScene} from '../scenes/index.ts';

export const fps = 60;
export const firstSourceFrame = 218;
const lastSourceFrame = 471;
export const frameCount = lastSourceFrame - firstSourceFrame + 1;

export const chapters = [
  {id:'ai-orb-greeting', name:'AI Orb Greeting', frame:0, hold:60, editable:false},
  ...['agent-onboarding-chat', 'integration-command-input'].map(id => {
    const item = registry.components.find(row => row.id === id)!;
    const frame = item.source!.startFrame! - firstSourceFrame;
    return {id, name:item.name, frame, hold:frame + item.posterFrame, editable:item.tier === 'free'};
  }),
];

export function drawBase44Frame(ctx: CanvasRenderingContext2D, shot:MotionScene, seconds:number, reply:string, prompt:string, orbColor:string) {
  ctx.save();
  ctx.scale(ctx.canvas.width / 640, ctx.canvas.height / 360);
  ctx.fillStyle = '#cbcbcb';
  ctx.fillRect(0, 0, 640, 360);
  shot.draw(ctx, seconds, {...shot.defaults, sourceEdit:1, reply, text:prompt, orbColor});
  ctx.restore();
}
