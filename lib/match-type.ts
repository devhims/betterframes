// Compare single lines at the same ink height, retaining each face's natural width.
import {catalogFamily,loadCatalogFont} from '../components/motion/fonts/catalog-loader.ts';
import {fontCatalog} from './font-catalog.ts';

function canvas(width:number,height:number) {
  const el=document.createElement('canvas');
  el.width=width; el.height=height;
  const ctx = el.getContext('2d',{willReadFrequently:true});
  if (!ctx) throw Error('Canvas 2D is unavailable.');
  return ctx;
}

function inkMask(ctx: CanvasRenderingContext2D) {
  const {width,height}=ctx.canvas;
  const {data}=ctx.getImageData(0,0,width,height);
  const luma=i=>Math.round(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2]);
  const corners=[0,width-1,width*(height-1),width*height-1].map(p=>luma(4*p)).sort((a,b)=>a-b);
  const background=(corners[1]+corners[2])/2;
  const histogram=new Uint32Array(256), levels=new Uint8Array(width*height);
  for(let i=0;i<levels.length;i++) {
    levels[i]=Math.round(Math.abs(luma(4*i)-background));histogram[levels[i]]++;
  }
  let contrast=255, count=0;
  while(contrast>0 && (count+=histogram[contrast])<Math.max(2,levels.length*.005)) contrast--;
  if(contrast<18) return null;
  let left=width,top=height,right=-1,bottom=-1;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++) {
    if(levels[y*width+x]<Math.max(12,contrast*.23))continue;
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  if(right<left||bottom<top)return null;
  const w=right-left+1,h=bottom-top+1;
  if(w/h>100)return null;
  const mask=canvas(w,h), pixels=mask.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(w*y+x);
    pixels.data[i+3]=Math.min(255,levels[(y+top)*width+left+x]*255/contrast);
  }
  mask.putImageData(pixels,0,0);
  const out=canvas(Math.max(1,Math.round(32*w/h)),32);
  out.drawImage(mask.canvas,0,0,out.canvas.width,32);
  const rgba=out.getImageData(0,0,out.canvas.width,32).data;
  const ink=new Uint8Array(out.canvas.width*32);
  for(let i=0;i<ink.length;i++)ink[i]=rgba[4*i+3];
  return {ink,width:out.canvas.width,mass:ink.reduce((a,b)=>a+b,0)};
}

function similarity(a,b) {
  let best=0;
  const start=Math.round((a.width-b.width)/2);
  for(let shift=start-1;shift<=start+1;shift++){
    let overlap=0;
    for(let y=0;y<32;y++)for(let x=Math.max(0,-shift);x<Math.min(b.width,a.width-shift);x++){
      overlap+=Math.min(a.ink[y*a.width+x+shift],b.ink[y*b.width+x]);
    }
    best=Math.max(best,overlap/(a.mass+b.mass-overlap));
  }
  return best;
}

export async function rankFonts(image: CanvasImageSource,region: {x:number; y:number; w:number; h:number},copy: string) {
  const text=copy.trim();
  if(!text)throw Error('Enter the words in the reference line.');
  const {x,y,w,h}=region;
  const scale=Math.min(1,900/w,180/h);
  const ref=canvas(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
  ref.fillStyle='white';ref.fillRect(0,0,ref.canvas.width,ref.canvas.height);
  ref.drawImage(image,x,y,w,h,0,0,ref.canvas.width,ref.canvas.height);
  const target=inkMask(ref);
  if(!target)throw Error('Select one readable line with a little background on each side.');
  await Promise.all(fontCatalog.map(async f=>{if(!await loadCatalogFont(f.name))throw Error('Could not load '+f.name+'.');}));
  const out: {name:string; weight:number; score:number}[]=[];
  for(const font of fontCatalog){
    const [low,high]=font.weights;
    const weights=low===high?[low]:[300,400,450,500,600,700,800].filter(w=>w>=low && w<=high);
    const ctx=canvas(1,1);let best={name:font.name,weight:font.sampleWeight,score:0};
    for(const weight of weights){
      const style=weight+' 36px '+catalogFamily(font.name);
      ctx.font=style;
      const width=Math.ceil(ctx.measureText(text).width)+16;
      if(width>4500)throw Error('Use a shorter line of text for matching.');
      ctx.canvas.width=width;ctx.canvas.height=74;ctx.font=style;
      ctx.fillStyle='white';ctx.fillRect(0,0,width,74);
      ctx.fillStyle='black';ctx.fillText(text,8,49);
      const sample=inkMask(ctx);
      if(!sample)continue;
      const score=similarity(target,sample);
      if(score>best.score) best={name:font.name,weight,score};
    }
    out.push(best);
  }
  return out.sort((a,b)=>b.score-a.score);
}
