'use client';
import {useEffect, useRef, useState, type ReactNode} from 'react';
import {RotateCcw, ScanLine} from 'lucide-react';
import {useVisiblePreviews} from '../preview-visibility';
import styles from '../base44/player.module.css';
import detail from './detail.module.css';

export default function RecordedPreview({name, src, poster, onInspect, tools}: {name: string; src: string; poster?: string; onInspect?: () => void; tools?:ReactNode}) {
  const video = useRef<HTMLVideoElement | null>(null);
  const visible = useVisiblePreviews(video);
  const active = visible.length > 0;
  const [blocked, setBlocked] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let current = true;
    if (active) {
      el.currentTime = 0;
      el.play().catch(() => { if (current) setBlocked(true); });
    } else el.pause();
    return () => { current = false; };
  }, [active]);
  function replay() {
    if (!video.current) return;
    video.current.currentTime = 0;
    video.current.play().catch(() => setBlocked(true));
  }
  return <>
    <div className={detail.recordingScreen}><video ref={video} className={styles.stage} style={{aspectRatio:'16/9'}} controls playsInline loop muted preload="metadata"
      aria-label={name + ' preview'} src={src} poster={poster} onError={() => {
        if (onInspect) onInspect();
        else setUnavailable(true);
      }} onPlay={()=>setBlocked(false)}/></div>
    {unavailable && <p role="status">The recording could not be loaded. <button onClick={() => {
      setUnavailable(false); video.current?.load(); replay();
    }}>Retry preview</button></p>}
    <div className={styles.transport}><button type="button" onClick={replay}><RotateCcw size={13}/>{blocked ? 'Play from start' : 'Replay'}</button>
      {onInspect && <button type="button" onClick={onInspect}><ScanLine size={13}/>Inspect frames</button>}{tools}</div>
  </>;
}
