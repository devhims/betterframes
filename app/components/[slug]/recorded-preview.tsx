'use client';
import {useEffect, useRef, useState} from 'react';
import {useVisiblePreviews} from '../preview-visibility';
import styles from '../base44/player.module.css';

export default function RecordedPreview({name, src, poster, onInspect}: {name: string; src: string; poster?: string; onInspect?: () => void}) {
  const video = useRef<HTMLVideoElement | null>(null);
  const visible = useVisiblePreviews(video);
  const active = visible.length > 0;
  const [blocked, setBlocked] = useState(false);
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
    <video ref={video} className={styles.stage} style={{aspectRatio:'16/9'}} controls playsInline loop muted preload="metadata"
      aria-label={name + ' preview'} src={src} poster={poster} onPlay={()=>setBlocked(false)}/>
    <div className={styles.transport}><button type="button" onClick={replay}>{blocked ? 'Play from start' : 'Replay'}</button>
      {onInspect && <button type="button" onClick={onInspect}>Inspect frames</button>}</div>
  </>;
}
