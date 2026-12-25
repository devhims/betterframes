'use client';
import { useEffect, useRef, useState } from 'react';

export default function SourcePlayer({ src, poster, clip, title }: { src: string; poster?: string; clip?: string | null; title: string }) {
  const video = useRef<HTMLVideoElement | null>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const seek = () => {
      const match = /^#t=(\d+(?:\.\d+)?)(?:&component=[a-z0-9-]+)?$/.exec(location.hash);
      if (match && el.readyState >= 1) el.currentTime = Math.min(el.duration, Number(match[1]));
    }
    seek();
    el.addEventListener('loadedmetadata', seek);
    window.addEventListener('hashchange', seek);
    return () => {
      el.removeEventListener('loadedmetadata', seek);
      window.removeEventListener('hashchange', seek);
    };
  }, [src, failedSource]);
  if (failedSource === src) return <figure style={{margin:0}}>
    {clip ? <video src={clip} width="960" height="540" style={{width:'min(100%, 960px)', height:'auto'}}
      controls muted playsInline loop preload="metadata" poster={poster} aria-label={title+' opening preview'}/>
      : <img src={poster} alt={title} style={{width:'min(100%, 960px)', height:'auto'}}/>}
    <figcaption>{clip ? 'Opening preview · Full recording unavailable' : 'Full recording unavailable'}</figcaption>
  </figure>;
  return <video ref={video} width="960" height="540" style={{ width: 'min(100%, 960px)', height: 'auto' }} controls playsInline preload="metadata" src={src} poster={poster} onError={() => setFailedSource(src)} aria-label={title}/>;
}
