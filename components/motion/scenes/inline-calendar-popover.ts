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
// Keep empty lists and labels. Missing values and partial color edits use the sample value.
function resolveEdits(options: Partial<typeof defaults>) {
  const color = options?.accent;
  return {
    recipient: typeof options?.recipient === "string" ? options.recipient : defaults.recipient,
    headline: typeof options?.headline === "string" ? options.headline : defaults.headline,
    days: Array.isArray(options?.days) ? options.days.filter(item => typeof item === "string") : defaults.days,
    action: typeof options?.action === "string" ? options.action : defaults.action,
    accent: typeof color === "string" && (color.startsWith("#")
      ? /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(color)
      : globalThis.CSS?.supports("color", color)) ? color : defaults.accent,
  };
}

export function draw(c: CanvasRenderingContext2D, t: number, options: Partial<typeof defaults> & { selectedDay?: string; timeLabel?: string } = {}){
  const p=resolveEdits(options),f=(Number.isFinite(t) ? t : 0)*24,open=ease(f,24,31),zoom=1-.09*ease(f,25,42);
  const days = p.days.slice(0, 7);
  const count = days.length;
  const width = 382 / Math.max(1, count);
  // A changed recipient should not leave the original name on the invitation.
  if (p.recipient !== defaults.recipient && options?.headline == null) {
    p.headline = p.recipient ? 'Meeting with ' + p.recipient : 'Meeting';
  }
  const requested = days.indexOf(options?.selectedDay ?? '');
  const selected = requested >= 0 ? requested : Math.min(3, count - 1);
  const slotX = 147 + selected * width;
  // Keep the source gesture within the chosen column as its width changes.
  const pickX = slotX + width * (21.8 / 76.4);
  const originalWeek = count === defaults.days.length && days.every((day, i) => day === defaults.days[i]);
  wash(c,'#c4dbe8','#ddebe6');glow(c,57,195,125,280,'#add2dc');
  c.save();c.translate(320,180);c.scale(zoom,zoom);c.translate(-320,-180);c.shadowBlur=10;c.shadowColor='#63798437';box(c,48,19,544,388,8,'white');c.shadowBlur=0;
  text(c,'To   '+p.recipient,66,44,11,'#505356');line(c,48,62,592,62,'#eee');text(c,'Hi '+p.recipient+',',66,93,13,'#252629');
  ['Thanks for reaching out! I’d love to chat and learn more about how','we could support us. Feel free to book a time below.'].forEach((s,i)=>text(c,s,66,122+i*16,12,'#333'));
  text(c,'/'+p.action.toLowerCase(),66,189,13,'#17191a');if(f<25){const a=ease(f,3,12)*(1-ease(f,20,25));c.save();c.globalAlpha=a;box(c,65,197,251,52,5,'#fcfcfc');text(c,'Add block',74,207,9,'#8a8a8a');box(c,68,216,244,25,3,'#f2f2f2');text(c,'▦  '+p.action,79,228,11,'#242424');c.restore();}
  if(open){c.save();c.globalAlpha=open;c.translate(0,6*(1-open));const x=134,y=93; c.shadowBlur=12;c.shadowColor='#0002';box(c,x,y,407,222,7,'white');c.shadowBlur=0;
    text(c,p.headline,x+12,y+16,10,'#202020','left',600);text(c,'30 min   ·   Next week  ›',x+397,y+16,9,'#5b5e64','right');
    days.forEach((v,i)=>{const xx=x+12+i*width;text(c,v,xx+2,y+43,9,'#494949');line(c,xx,y+54,xx,y+184,'#e3e4e6');box(c,xx+2,y+55+(i%3)*8,width-5,35,3,'#ebebeb');text(c,['Team sync','Research','Check-in'][i%3],xx+5,y+63+(i%3)*8,7,'#393939');});
    if (count) {
      if (ease(f, 39, 53)) box(c, slotX, y + 137, width - 6, 17, 3, '#d7e7ef');
      line(c, slotX, y + 138, slotX, y + 154, p.accent, 2);
      const dateLabel = originalWeek && options?.selectedDay === undefined ? 'Mon, May 14 – 18' : days[selected];
      text(c, dateLabel + '    ' + (options?.timeLabel ?? '1:00 PM'), x + 13, y + 203, 9, '#676c70');
    }
    c.restore();}
  pointer(c,keys(f,[[0,121],[20,142],[35,237],[52, count ? pickX : 237], [80, count ? pickX + 43 : 237]]),keys(f,[[0,279],[20,230],[35,245],[52,230],[80,273]]),.9);c.restore();
}
