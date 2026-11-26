export function ease(t,a,b){const p=Math.max(0,Math.min(1,(t-a)/(b-a)));return p*p*(3-2*p);}
export function keys(t,stops){for(let i=1;i<stops.length;i++){const [b,y]=stops[i];if(t<=b){const [a,x]=stops[i-1];return x+(y-x)*ease(t,a,b);}}return stops.at(-1)[1];}
export function line(c,x,y,xx,yy,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
export function wash(c,a,b){const g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,640,360);}
export function pointer(c,x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.moveTo(0,0);c.lineTo(0,19);c.lineTo(5,14);c.lineTo(9,22);c.lineTo(12,20);c.lineTo(8,12);c.lineTo(15,12);c.closePath();c.fillStyle='#17181b';c.strokeStyle='#fff';c.lineWidth=1.25;c.fill();c.stroke();c.restore();}
export function text(c,str,x,y,size,color,align='left',weight=400,family='Arial'){c.font=weight+' '+size+'px '+family;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);}
export function fit(c,str,x,y,size,width,color,align='left',weight=400,family='Arial'){c.font=weight+' '+size+'px '+family;const factor=Math.min(1,width/Math.max(1,c.measureText(str).width));text(c,str,x,y,size*factor,color,align,weight,family);}
