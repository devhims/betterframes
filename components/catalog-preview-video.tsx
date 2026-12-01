'use client';
import {useEffect, useRef, useState} from 'react';

type Props = {
  id: string;
  src: string;
  className?: string;
  inPlaybackRange: boolean;
  paused: boolean;
  markReady: (id: string, ready: boolean) => void;
  markBuffered?: (id: string) => void;
};

// A clip counts as downloaded once its buffer reaches the end.
function downloaded(video: HTMLVideoElement) {
  const {buffered, duration} = video;
  return buffered.length > 0 && Number.isFinite(duration) && buffered.end(buffered.length - 1) >= duration - 0.1;
}

export default function CatalogPreviewVideo({id, src, className, inPlaybackRange, paused, markReady, markBuffered}: Props) {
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

  return <video ref={ref} className={className} aria-hidden="true" style={{opacity: showFrame ? 1 : 0}} data-showing={showFrame || undefined}
    preload={inPlaybackRange ? 'auto' : 'metadata'} muted loop playsInline
    onPlaying={() => { setShowFrame(true); markReady(id, true); }}
    onProgress={event => { if (markBuffered && downloaded(event.currentTarget)) markBuffered(id); }}
    onError={() => { setShowFrame(false); markReady(id, true); }}/>;
}
