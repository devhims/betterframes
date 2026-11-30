import {box} from './graphics.ts';
import { ease, wash, text, keys } from './shot-graphics.ts';

export const component = {
  "id": "orbiting-integration-icons",
  "name": "Orbiting Integration Icons",
  "category": "Product UI & Devices",
  "type": "Integration diagram",
  "description": "App icons assemble into a rotating ring around a typed title, then move aside for the next panel.",
  appearance: ["Dark UI", "Diagrammatic"],
  roles: ["Explainer", "Product reveal"],
  motion: ["Orbit", "Rotation"],
  "tags": [
    "ring",
    "orbit",
    "logos",
    "integrations"
  ],
  "source": {
    "id": "FcSzZsEXDFk",
    "film": "Replit Connectors",
    "creator": "Replit",
    "page": "/film/FcSzZsEXDFk/",
    "video": "https://www.youtube.com/watch?v=FcSzZsEXDFk",
    "startFrame": 0,
    "endFrame": 67,
    "startSeconds": 0.0,
    "endSeconds": 2.72
  },
  "fps": 25.0,
  "frames": 68,
  "posterFrame": 43
};
import {drawLogo} from '../studies/connector-logos.ts';
const filmServices=['GitHub','Spotify','Outlook','YouTube','Google Sheets','Dropbox','Linear','Asana','Google Docs','Notion'];
export const defaults={text:'Connectors',prefix:'Introducing',services:[...filmServices],accent:'#ff862e'};
export function draw(c: CanvasRenderingContext2D, t: number, options: Partial<typeof defaults> & {icons?: Record<string, CanvasImageSource>} = {}){
  const p={...defaults,...options}, f=t*25, leave=ease(f,57,68), count=p.services.length;
  wash(c,'#031634','#021431');
  const scale=keys(f,[[0,2.15],[5,1],[57,1],[67,.62]]);
  c.save();c.translate(320,180);c.scale(scale,scale);
  const word=p.text.slice(0,Math.round(p.text.length*ease(f,8,23)));
  c.font='500 19px Arial';const w=c.measureText(p.prefix+'  ').width,total=w+c.measureText(word).width;
  text(c,p.prefix,-total/2,0,19,'#fff');text(c,word,-total/2+w,0,19,p.accent);c.restore();
  if(!count)return;
  const radius=143+85*leave, rotation=-Math.PI/2+.011*(f-43);
  c.save();c.translate(320,180);c.strokeStyle='#ffd07d';c.shadowColor='#ffb740';c.shadowBlur=3+7*Math.sin(ease(f,20,59)*Math.PI);
  c.lineWidth=1.4;c.globalAlpha=(1-leave)*ease(f,14,24);c.beginPath();c.arc(0,0,radius,rotation,rotation+6.2831*ease(f,13,29));c.stroke();c.restore();
  p.services.forEach((name,i)=>{const u=ease(f,5+i*.9,15+i*.9),angle=rotation+2*Math.PI*i/count-(1-u)*.8,dist=radius+160*(1-u);
    c.save();c.globalAlpha=u;c.translate(320+Math.cos(angle)*dist,180+Math.sin(angle)*dist);box(c,-17,-17,34,34,6,'white');
    const at=filmServices.indexOf(name),icon=options.icons?.[name];
    if(icon)c.drawImage(icon,-12,-12,24,24);
    else if(at>=0)drawLogo(c,at,-12,-12,24,24);
    else text(c,name.slice(0,2).toUpperCase(),0,0,12,p.accent,'center',650);c.restore();});
}
