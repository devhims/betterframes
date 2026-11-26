'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './base44/player.module.css';

export function usePlayback(frameCount, fps, initialFrame, playPosterFromStart = false, autoplay) {
  const startFrame = useRef(initialFrame);
  const userControlled = useRef(false);
  const poster = useRef(playPosterFromStart);
  const [frame, setFrame] = useState(playPosterFromStart ? 0 : initialFrame);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (playPosterFromStart && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFrame(initialFrame);
    }
  }, [playPosterFromStart, initialFrame]);
  useEffect(() => {
    if (autoplay === undefined) return;
    if (autoplay && !userControlled.current) {
      startFrame.current = 0;
      poster.current = false;
      setFrame(0);
      setPlaying(true);
    } else if (!autoplay) {
      setPlaying(false);
    }
  }, [autoplay]);
  const clock = useRef(null);
  useEffect(() => {
    if (!playing) return;
    let id;
    function tick(now) {
      clock.current ??= now;
      const next = startFrame.current + Math.floor((now - clock.current) * fps / 1000);
      if (autoplay !== undefined) setFrame(next % frameCount);
      else setFrame(Math.min(next, frameCount - 1));
      if (autoplay === undefined && next >= frameCount - 1) setPlaying(false);
      else id = requestAnimationFrame(tick);
    }
    clock.current = null;
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, fps, frameCount, autoplay]);

  function seek(next) {
    userControlled.current = true;
    poster.current = false;
    setPlaying(false);
    setFrame(next);
  }
  function play(start) {
    userControlled.current = true;
    poster.current = false;
    startFrame.current = start;
    clock.current = null;
    setFrame(start);
    setPlaying(true);
  }
  function toggle() {
    userControlled.current = true;
    if (playing) setPlaying(false);
    else play(poster.current || frame === frameCount - 1 ? 0 : frame);
  }
  return { frame, playing, toggle, seek, replay: () => play(0), fps, frameCount };
}

export function Transport({ frame, playing, toggle, seek, replay, fps, frameCount }) {
  return <div className={styles.transport}>
    <button onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
    <button onClick={replay}>Replay</button>
    <input aria-label="Preview frame" type="range" min="0" max={frameCount - 1} value={frame} onChange={e => seek(Number(e.target.value))}/>
    <output>{(frame / fps).toFixed(2)} s</output>
  </div>;
}
