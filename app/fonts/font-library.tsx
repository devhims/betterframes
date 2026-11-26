'use client';
import {useEffect,useRef,useState} from 'react';
import {Upload,Download} from 'lucide-react';
import {fontCatalog} from '../../lib/font-catalog.ts';
import {rankFonts} from '../../lib/match-type.ts';
import {loadCatalogFont,catalogFamily} from '../../components/motion/fonts/catalog-loader.ts';
import styles from './fonts.module.css';

export default function FontLibrary(){
  const [copy,setCopy]=useState('Every web search');
  const [weight,setWeight]=useState('specimen');
  const [media,setMedia]=useState<{url:string; type:string} | null>(null),[still,setStill]=useState(''),[crop,setCrop]=useState<{x:number; y:number; w:number; h:number} | null>(null);
  const [ranking,setRanking]=useState<Awaited<ReturnType<typeof rankFonts>>>([]),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  const img=useRef<HTMLImageElement | null>(null),video=useRef<HTMLVideoElement | null>(null),drag=useRef<{x:number; y:number} | null>(null),generation=useRef(0);
  useEffect(()=>{Promise.all(fontCatalog.map(f=>loadCatalogFont(f.name))).then(results=>{
    if(results.includes(false))setMessage('A specimen font could not be loaded. Refresh to retry.');
  });},[]);
  useEffect(()=>()=>{if(media)URL.revokeObjectURL(media.url);},[media]);
  function invalidate(){generation.current++;setRanking([]);setBusy(false);setMessage('');}
  function selectFile(file){
    if(!file)return;
    invalidate();setCrop(null);setStill('');
    if(!/^(video|image)\//.test(file.type)){setMedia(null);setMessage('Choose an image or video file.');return;}
    const url=URL.createObjectURL(file);setMedia({url,type:file.type});
    if(file.type.startsWith('image/'))setStill(url);
  }
  function capture(){
    const v=video.current;if(!v?.videoWidth)return;
    v.pause();const el=document.createElement('canvas');el.width=v.videoWidth;el.height=v.videoHeight;
    el.getContext('2d')!.drawImage(v,0,0);invalidate();setCrop(null);setStill(el.toDataURL());
  }
  function point(e){
    const rect=e.currentTarget.getBoundingClientRect();
    return {x:Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),y:Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height))};
  }
  function changeCrop(e){
    if(!drag.current)return;
    const p=point(e),s=drag.current;
    setCrop({x:Math.min(s.x,p.x),y:Math.min(s.y,p.y),w:Math.abs(p.x-s.x),h:Math.abs(p.y-s.y)});
  }
  async function match(){
    const el=img.current;if(!el?.naturalWidth)return;
    const token=++generation.current;setBusy(true);setMessage('');
    const r=crop && crop.w>.002 && crop.h>.002?crop:{x:0,y:0,w:1,h:1};
    try{
      const order=await rankFonts(el,{x:r.x*el.naturalWidth,y:r.y*el.naturalHeight,w:r.w*el.naturalWidth,h:r.h*el.naturalHeight},copy);
      if(token===generation.current){setRanking(order);setWeight('specimen');}
    }catch(e){if(token===generation.current)setMessage(e instanceof Error ? e.message : "Could not match the typeface.");}
    finally{if(token===generation.current)setBusy(false);}
  }
  const faces=ranking.length?ranking.map(r=>fontCatalog.find(f=>f.name===r.name)!):fontCatalog;
  return <div className={styles.page}>
    <h1>Font catalog</h1>
    <p className={styles.intro}>Compare the words in a film frame across {fontCatalog.length} type specimens.</p>
    <div className={styles.controls}>
      <label>Specimen text<input value={copy} maxLength={160} onChange={e=>{invalidate();setCopy(e.target.value);}}/></label>
      <label>Weight<select value={weight} onChange={e=>setWeight(e.target.value)}>
        <option value="specimen">{ranking.length?'Matched weight':'Specimen weight'}</option>
        {[300,400,500,600,700,800].map(w=><option key={w}>{w}</option>)}
      </select></label>
      <label className={styles.upload}><Upload size={16}/>{media?'Change reference':'Add film or frame'}<input type="file" accept="image/*,video/*" onChange={e=>selectFile(e.target.files?.[0])}/></label>
    </div>
    {media && <section aria-label="Film reference" className={styles.reference}>
      {media.type.startsWith('video/') && <><video ref={video} src={media.url} onError={()=>setMessage('This video could not be decoded. Try a still frame.')} controls playsInline preload="auto"/><button onClick={capture}>Use current frame</button></>}
      {still && <><p>Drag over one line, or use a tightly cropped image. Enter those words above.</p>
        <div className={styles.crop} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);invalidate();drag.current=point(e);setCrop(null);}}
          onPointerMove={changeCrop} onPointerUp={e=>{changeCrop(e);drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
          <img ref={img} src={still} onError={()=>setMessage('This image could not be decoded. Try a PNG or JPEG frame.')} alt="Reference frame for matching" draggable={false}/>
          {crop && <span style={{left:crop.x*100+'%',top:crop.y*100+'%',width:crop.w*100+'%',height:crop.h*100+'%'}}/>}
        </div>
        <div className={styles.actions}><button onClick={match} disabled={busy}>{busy?'Comparing…':'Find closest matches'}</button>
          {crop && <button onClick={()=>{invalidate();setCrop(null);}}>Use whole image</button>}</div></>}
      <button onClick={()=>{invalidate();setMedia(null);setStill('');setCrop(null);}}>Remove reference</button>
    </section>}
    <div role="status" className={styles.status}>{message || (ranking.length?'Ordered by letterform and line-width similarity.':'')}</div>
    <section className={styles.grid} aria-label="Font specimens">
      {faces.map((f,i)=>{const w=weight==='specimen'?(ranking[i]?.weight??f.sampleWeight):Math.max(f.weights[0],Math.min(f.weights[1],Number(weight)));
        return <article key={f.name}>
          <header><h2>{f.name}</h2><span>{f.role}</span></header>
          <p className={styles.sample} style={{fontFamily:catalogFamily(f.name),fontWeight:w}}>{copy || 'Aa'}</p>
          <footer><span>Weight {w}</span><div><a href={f.license}>License</a><a href={f.src} download={f.name.replaceAll(' ','-')+'.woff2'}><Download size={14}/> Font</a></div></footer>
        </article>;})}
    </section>
  </div>;
}
