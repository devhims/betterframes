export const component = {
  "id": "theme-hue-slider",
  "name": "Live Hue Picker",
  "category": "Product UI & Devices",
  "type": "Color control",
  "description": "A rainbow hue slider changes the selected headline color on a split-screen design canvas.",
  appearance: ["Light UI", "Bold typography"],
  roles: ["Feature demo", "UI walkthrough"],
  motion: ["Cursor movement", "Color shift"],
  "tags": [
    "color picker",
    "slider",
    "theme",
    "live preview"
  ],
  "source": {
    "id": "oIcP3BOvyeY",
    "film": "Base44",
    "creator": "Base44",
    "page": "/film/oIcP3BOvyeY/",
    "video": "https://www.youtube.com/watch?v=oIcP3BOvyeY",
    "startFrame": 934,
    "endFrame": 983,
    "startSeconds": 37.36,
    "endSeconds": 39.36
  },
  "fps": 25,
  "frames": 50,
  "posterFrame": 33
};

import { box } from './graphics.ts';
import { ease, keys, pointer, text } from './shot-graphics.ts';
import { leaf } from '../studies/theme-leaf.ts';

export const defaults = { heading: 'Learn.', label: 'Title', startColor: '#e3ff9c', endColor: '#07491a' };

export function draw(ctx: CanvasRenderingContext2D, seconds: number, options: Partial<typeof defaults> = {}) {
  const props = { ...defaults, ...options };
  const f = seconds * component.fps;
  ctx.fillStyle = '#e7e5df';
  ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = '#65d77c';
  ctx.fillRect(0, 0, 320, 360);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 295, 73);
  leaf(ctx, 0, 0, 0, 280, 59);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 108, 294, 165);
  ctx.clip();
  ctx.font = '500 204px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = props.startColor;
  ctx.fillText(props.heading, 283, 246);
  ctx.globalAlpha = ease(f, 21, 33);
  ctx.fillStyle = props.endColor;
  ctx.fillText(props.heading, 283, 246);
  ctx.restore();
  ctx.strokeStyle = '#2855cf';
  ctx.lineWidth = .7;
  ctx.strokeRect(-1, 108, 294, 165);
  box(ctx, 270, 87, 24, 14, 2, '#3045dc');
  text(ctx, props.label, 282, 94, 9, 'white', 'center', 600);
  ctx.fillStyle = '#147638';
  ctx.fillRect(0, 314, 293, 6);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 314, 235, 6);

  const expand = ease(f, 0, 5);
  const ramp = ctx.createLinearGradient(359, 0, 599, 0);
  ['#f31b23','#f4b138','#efff67','#3eff90','#5bf6fc','#3a48fc','#9401fe','#fb0cd5'].forEach((c,i) => ramp.addColorStop(i / 7,c));
  box(ctx, 359, 175, 240 * expand + .01, 12, 6, ramp);
  const thumb = keys(f, [[0,424],[21,424],[26,438],[32,453],[49,453]]);
  ctx.fillStyle = '#fff';
  ctx.fillRect(thumb - 3, 171, 6, 21);
  pointer(ctx, keys(f, [[0,267],[9,267],[14,316],[20,424],[23,424],[32,453]]), keys(f, [[0,243],[9,243],[14,220],[20,187],[48,187]]), .94);
}
