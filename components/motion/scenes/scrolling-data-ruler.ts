import { line, wash, text, keys } from './shot-graphics.ts';

export const component = {
  "id": "scrolling-data-ruler",
  "name": "Scrolling Data Ruler",
  "category": "Data & Proof",
  "type": "Scrolling labels",
  "description": "Record names and tick marks accelerate past a fixed reading point on a horizontal scale.",
  appearance: ["Minimal", "Monochrome"],
  roles: ["Explainer"],
  motion: ["Slide"],
  "tags": [
    "records",
    "ruler",
    "scroll",
    "labels"
  ],
  "source": {
    "id": "HSVVMgExV9U",
    "film": "Ask Attio",
    "creator": "Attio",
    "page": "/films/HSVVMgExV9U/",
    "video": "https://www.youtube.com/watch?v=HSVVMgExV9U",
    "startFrame": 714,
    "endFrame": 849,
    "startSeconds": 23.823800000000002,
    "endSeconds": 28.361666666666668
  },
  "fps": 29.97002997002997,
  "frames": 136,
  "posterFrame": 88
};
export const defaults={prefix:'and every',records:['User record','Stripe payment','Posthog event','Company record','Polytomic data','Deal','Hightouch data','Workspace','Conversation','Transaction'],ink:'#101211'};
export function draw(c: CanvasRenderingContext2D, t: number, options: Partial<typeof defaults> = {}){
  const p={...defaults,...options},f=t*component.fps;
  wash(c,'#fafafa','#fafafa');
  const distance=keys(f,[[0,0],[17,0],[35,153],[52,319],[69,700],[88,937],[105,1960],[130,2720]]);
  const start=320-distance,center=178;
  for(let i=-28;i<55;i++){const x=start+21*i;line(c,x,211,x,211+(i%5===0?14:7),i%5===0?'#d7d8d8':'#eeeeef',.7);}
  text(c,p.prefix,start,center,24,p.ink,'center',500);
  p.records.forEach((s,i)=>{const x=start+252*(i+1);if(x<-130||x>770)return;text(c,s,x,center,24,p.ink,'center',500);line(c,x,209,x,229,p.ink,1.5);});
}
