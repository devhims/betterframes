'use client';
import {useEffect, useRef, useState} from 'react';

type Props = {
  id: string;
  src: string;
  className?: string;
  inPlaybackRange: boolean;
  paused: boolean;
  markReady: (id: string, ready: boolean) => void;
};

export default function CatalogPreviewVideo({id, src, className, inPlaybackRange, paused, markReady}: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [showFrame, setShowFrame] = useState(false);
  useEffect(() => {
    const video = ref.current!;
    video.src = src;
    return () => {
      video.removeAttribute('src');
      video.load();
      markReady(id, false);
    };
  }, [id, src, markReady]);

  useEffect(() => {
    const video = ref.current!;
    let active = true;
    if (paused || !inPlaybackRange) video.pause();
    else video.play().catch(() => { if (active) markReady(id, true); });
    return () => { active = false; };
  }, [id, paused, inPlaybackRange, src, markReady]);

  return <video ref={ref} className={className} aria-hidden="true" style={{opacity: showFrame ? 1 : 0}}
    preload={inPlaybackRange ? 'auto' : 'metadata'} muted loop playsInline
    onPlaying={() => { setShowFrame(true); markReady(id, true); }}
    onError={() => { setShowFrame(false); markReady(id, true); }}/>;
}
