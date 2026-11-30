import { box, glow } from './graphics.ts';
import { ease, pointer, line, wash, text, keys } from './shot-graphics.ts';

export const component = {
  "id": "inline-calendar-popover",
  "name": "Inline Calendar Popover",
  "category": "Product UI & Devices",
  "type": "Calendar picker",
  "description": "A slash command opens a five-day scheduling calendar inside an email draft. The cursor picks an available time.",
  appearance: ["Light UI", "Restrained"],
  roles: ["UI walkthrough", "Workflow step"],
  motion: ["Cursor movement", "Panel reveal"],
  "tags": [
    "schedule",
    "calendar",
    "email",
    "command"
  ],
  "source": {
    "id": "54l-1NfXnX8",
    "film": "Notion Mail",
    "creator": "Notion",
    "page": "/films/54l-1NfXnX8/",
    "video": "https://www.youtube.com/watch?v=54l-1NfXnX8",
    "startFrame": 827,
    "endFrame": 907,
    "startSeconds": 34.458333333333336,
    "endSeconds": 37.833333333333336
  },
  "fps": 24.0,
  "frames": 81,
  "posterFrame": 50
};
export const defaults={recipient:'Trey',headline:'Meeting with Trey',days:['May 14','May 15','May 16','May 17','May 18'],action:'Schedule',accent:'#3787bc'};
export function draw(c: CanvasRenderingContext2D, t: number, options: Partial<typeof defaults> = {}){
  const p={...defaults,...options},f=t*24,open=ease(f,24,31),zoom=1-.09*ease(f,25,42);
  wash(c,'#c4dbe8','#ddebe6');glow(c,57,195,125,280,'#add2dc');
  c.save();c.translate(320,180);c.scale(zoom,zoom);c.translate(-320,-180);c.shadowBlur=10;c.shadowColor='#63798437';box(c,48,19,544,388,8,'white');c.shadowBlur=0;
  text(c,'To   '+p.recipient,66,44,11,'#505356');line(c,48,62,592,62,'#eee');text(c,'Hi '+p.recipient+',',66,93,13,'#252629');
  ['Thanks for reaching out! I’d love to chat and learn more about how','we could support us. Feel free to book a time below.'].forEach((s,i)=>text(c,s,66,122+i*16,12,'#333'));
  text(c,'/'+p.action.toLowerCase(),66,189,13,'#17191a');if(f<25){const a=ease(f,3,12)*(1-ease(f,20,25));c.save();c.globalAlpha=a;box(c,65,197,251,52,5,'#fcfcfc');text(c,'Add block',74,207,9,'#8a8a8a');box(c,68,216,244,25,3,'#f2f2f2');text(c,'▦  '+p.action,79,228,11,'#242424');c.restore();}
  if(open){c.save();c.globalAlpha=open;c.translate(0,6*(1-open));const x=134,y=93; c.shadowBlur=12;c.shadowColor='#0002';box(c,x,y,407,222,7,'white');c.shadowBlur=0;
    text(c,p.headline,x+12,y+16,10,'#202020','left',600);text(c,'30 min   ·   Next week  ›',x+397,y+16,9,'#5b5e64','right');
    const count=Math.max(1,Math.min(7,p.days.length)),width=382/count;
    p.days.slice(0,count).forEach((v,i)=>{const xx=x+12+i*width;text(c,v,xx+2,y+43,9,'#494949');line(c,xx,y+54,xx,y+184,'#e3e4e6');box(c,xx+2,y+55+(i%3)*8,width-5,35,3,'#ebebeb');text(c,['Team sync','Research','Check-in'][i%3],xx+5,y+63+(i%3)*8,7,'#393939');});
    const chosen=ease(f,39,53);if(chosen)box(c,x+13+width*3,y+137,width-6,17,3,'#d7e7ef');line(c,x+13+width*3,y+138,x+13+width*3,y+154,p.accent,2);
    text(c,'Mon, May 14 – 18    1:00 PM',x+13,y+203,9,'#676c70');c.restore();}
  pointer(c,keys(f,[[0,121],[20,142],[35,237],[52,398],[80,441]]),keys(f,[[0,279],[20,230],[35,245],[52,230],[80,273]]),.9);c.restore();
}
