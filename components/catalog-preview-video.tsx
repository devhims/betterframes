'use client';
import {useEffect, useRef} from 'react';

export default function CatalogPreviewVideo({src, poster, className, inPlaybackRange, paused}: {src:string; poster?:string; className?:string; inPlaybackRange:boolean; paused:boolean}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.src = src;
    return () => {
      // Removing a video from the DOM alone can leave its download running.
      video.removeAttribute('src');
      video.load();
    };
  }, [src]);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused || !inPlaybackRange) video.pause();
    else video.play().catch(() => {});
  }, [paused, inPlaybackRange, src]);
  return <video ref={ref} className={className} aria-hidden="true" poster={poster}
    preload={paused ? 'none' : 'auto'} muted loop playsInline onError={event=>{event.currentTarget.hidden=true;}}/>;
}
