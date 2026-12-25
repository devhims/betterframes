import { box } from './graphics.ts';
import { ease, line, wash, text, fit, keys } from './shot-graphics.ts';

export const component = {
  "id": "team-directory-carousel",
  "name": "Team Directory Carousel",
  "category": "Galleries & Layouts",
  "type": "Profile carousel",
  "description": "Profile cards advance along a horizontal organization chart. The active card opens to show its banner and contact controls.",
  appearance: ["Light UI", "Restrained"],
  roles: ["UI walkthrough"],
  motion: ["Slide", "Expand"],
  "tags": [
    "people",
    "profile",
    "carousel",
    "directory"
  ],
  "source": {
    "id": "cspJ0VzQwFw",
    "film": "Dropbox Dash",
    "creator": "Dropbox",
    "page": "/films/cspJ0VzQwFw/",
    "video": "https://www.youtube.com/watch?v=cspJ0VzQwFw",
    "startFrame": 753,
    "endFrame": 812,
    "startSeconds": 31.375,
    "endSeconds": 33.875
  },
  "fps": 24.0,
  "frames": 60,
  "posterFrame": 37
};
import {drawPortrait} from '../shared/people-portraits.ts';
export const defaults={names:['Mariah Casey','Bethany Frazier','Robert Standen'],roles:['Digital Marketing Specialist','Senior Director, Brand Marketing','VP of Marketing'],accent:'#b8a0e1'};
// Keep empty lists and labels. Missing values and partial color edits use the sample value.
function resolveEdits(options: Partial<typeof defaults>) {
  const color = options?.accent;
  return {
    names: Array.isArray(options?.names) ? options.names.filter(item => typeof item === "string") : defaults.names,
    roles: Array.isArray(options?.roles) ? options.roles.filter(item => typeof item === "string") : defaults.roles,
    accent: typeof color === "string" && (color.startsWith("#")
      ? /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)
      : globalThis.CSS?.supports("color", color)) ? color : defaults.accent,
  };
}

export function draw(c: CanvasRenderingContext2D, t: number, options: Partial<typeof defaults> & { caption?: string } = {}){
  const p=resolveEdits(options),f=(Number.isFinite(t) ? t : 0)*24,zoom=1+.11*ease(f,37,53);
  const travel = keys(f, [[0, 0], [7, 0], [17, 1], [24, 1], [33, 2], [59, 2]]);
  const index = Math.min(travel, Math.max(0, p.names.length - 1));
  wash(c,'#fff','#f2f6fc');c.save();c.translate(320,180);c.scale(zoom,zoom);
  line(c,-420,0,420,0,'#e3e6ea',1.1);
  p.names.forEach((name,i)=>{const x=(i-index)*219,focus=1-ease(Math.abs(i-index),0,.94),w=104+54*focus,h=99+105*focus,left=x-w/2,y=-h/2;
    c.save();c.globalAlpha=(.42+.58*focus)*(focus>.05?1:1-ease(f,26,35));c.shadowBlur=7*focus;c.shadowColor='#85879948';c.shadowOffsetY=3;box(c,left,y,w,h,6,'white');c.shadowBlur=c.shadowOffsetY=0;
    c.save();c.beginPath();c.roundRect(left,y,w,h,5);c.clip();
    if(focus>.05){box(c,left,y,w,44*focus,0,p.accent);for(let j=0;j<5;j++){c.beginPath();c.arc(left+j*45,y+4+12*(j%2),14,0,Math.PI*2);c.fillStyle=j%2?'#e3d4f0':'#c7b4dd';c.fill();}}c.restore();
    const cx=x-40*focus,cy=y+24+22*focus;const r=16+14*focus;c.save();c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.clip();drawPortrait(c,i%3,cx-r,cy-r,2*r,2*r);c.restore();
    const align=focus>.5?'left':'center',tx=align==='left'?left+12:x;
    fit(c,name,tx,cy+40,12,w-19,'#171b20',align,650);
    fit(c,p.roles[i%Math.max(1,p.roles.length)]||'',tx,cy+56,8.5,w-18,'#60646b',align);
    if(focus>.3){c.globalAlpha=focus;line(c,left+10,cy+67,left+w-10,cy+67,'#e3e5e6');text(c,'✉  Send message      ▦    ⋯',left+12,cy+88,9,'#30333a');text(c,'⌖  Location        ◷  Local time',left+12,cy+116,8,'#73767a');}c.restore();});c.restore();text(c,options?.caption ?? 'Coming soon',320,342,7,'#727785','center');
}
