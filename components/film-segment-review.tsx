'use client';
import {readFilmHash, segmentHash} from '../lib/film-segment';
interface Segment {start:number; end:number; name:string; note:string; layerId?:string; preview?:string; pick?:boolean}

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {Film, Play, RotateCcw} from 'lucide-react';
import styles from './film-segment-review.module.css';

function stamp(seconds) {
  const minutes = Math.floor(seconds / 60);
  return minutes + ':' + (seconds % 60).toFixed(2).padStart(5, '0');
}

export default function FilmSegmentReview({film, review, src, onSelectTime, belowPlayer, details}) {
  const {fps, segments} = review;
  const render = useRef<HTMLVideoElement | null>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const segmentLimit = useRef<Segment | null>(null);
  const pending = useRef<{time:number; play:boolean} | null>(null);
  const [selected, setSelected] = useState<Segment | null>(null);
  const [all, setAll] = useState(false);
  const picks = segments.filter(row => row.pick);
  const [chapters, setChapters] = useState(false);
  const sequences: Segment[] = review.sequences ?? [];
  const rows = [...segments, ...sequences];

  // Only rendered in the local footage player. Missing renders leave the source usable.
  const [availableClip, setAvailableClip] = useState('');
  const clip = selected?.layerId ? '/api/review-footage/' + film.id + '-' + selected.layerId + '.mp4' : '';
  useEffect(() => {
    if (!clip) return;
    const controller = new AbortController();
    fetch(clip, {method:'HEAD', signal:controller.signal})
      .then(response => {
        if (!controller.signal.aborted && response.ok && response.headers.get('content-type')?.startsWith('video/')) setAvailableClip(clip);
      }).catch(() => {});
    return () => controller.abort();
  }, [clip]);

  function seek(time, play) {
    const el = video.current;
    if (!el?.readyState) {
      pending.current = {time, play};
      return;
    }
    pending.current = null;
    el.currentTime = time;
    if (play) el.play().catch(() => {});
    else el.pause();
  }

  function show(row, time, play) {
    segmentLimit.current = row;
    setSelected(row);
    seek(time, play);
  }

  useEffect(() => {
    function restore() {
      const {time, row} = readFilmHash<Segment>(location.hash, rows);
      setChapters(!!row && sequences.includes(row));
      if (row && !row.pick && !sequences.includes(row)) setAll(true);
      show(row || null, time, false);
    }
    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, [review]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let frame;
    const tick = () => {
      const row = segmentLimit.current;
      if (row && !el.seeking && el.currentTime >= row.end) {
        el.pause();
        el.currentTime = row.end - 0.5 / fps;
      }
      if (!el.paused) frame = requestAnimationFrame(tick);
    }
    function start() { cancelAnimationFrame(frame); tick(); }
    el.addEventListener('playing', start);
    return () => { el.removeEventListener('playing', start); cancelAnimationFrame(frame); };
  }, [fps]);

  function choose(row) {
    const time = row?.start ?? 0;
    const url = new URL(location.href);
    url.hash = row ? segmentHash(row, rows) : '';
    if (url.href !== location.href) history.pushState(history.state, '', url);
    onSelectTime(time);
    show(row, time, true);
  }

  return <section className={'detail-grid '+styles.layout} aria-label="Film segment review">
    <div className={styles.column}>
      <div className={styles.stage}>
        <div className="film-screen-frame" data-glass=""><video ref={video} src={src} controls playsInline preload="metadata" aria-label={film.title}
          onPlay={() => render.current?.pause()}
          onLoadedMetadata={() => { if (pending.current) seek(pending.current.time, pending.current.play); }}
          onSeeking={event => {
            const row = segmentLimit.current;
            const time = event.currentTarget.currentTime;
            if (row && (time < row.start - 0.001 || time > row.end + 0.04)) {
              segmentLimit.current = null;
              setSelected(null);
            }
          }}/></div>
        {selected && <div className={styles.caption} aria-live="polite">
          <div><strong>{selected.name}</strong><p>{selected.note}</p>
            {selected.preview && <Link href={selected.preview}>Open component preview</Link>}
          </div>
          <button className="mk-btn sm ghost" onClick={() => choose(selected)} aria-label="Replay selected segment"><RotateCcw size={16}/> Replay</button>
        </div>}
        {clip && availableClip === clip && <details key={clip} className={styles.render}>
          <summary>Compare local render</summary>
          <video ref={render} src={clip} controls muted playsInline preload="metadata" aria-label="Local render"
            onPlay={() => video.current?.pause()}/>
        </details>}
      </div>
      {belowPlayer}
    </div>
    <div className={styles.sidebar}>
      <aside data-glass="" className={styles.panel} aria-label="Review segments">
        <header><h2>Film segments</h2><button className="mk-btn sm ghost" onClick={() => choose(null)}><Film size={14}/> Full film</button></header>
        <div className={'mk-pill-tabs '+styles.filters} aria-label="Segment filter">
          <button aria-pressed={!chapters && !all} onClick={() => { setChapters(false); setAll(false); }}>Shortlist <span>{picks.length}</span></button>
          <button aria-pressed={!chapters && all} onClick={() => { setChapters(false); setAll(true); }}>All segments <span>{segments.length}</span></button>
          {sequences.length > 0 && <button aria-pressed={chapters} onClick={() => setChapters(true)}>Sequences <span>{sequences.length}</span></button>}
        </div>
        <ul>{(chapters ? sequences : all ? segments : picks).map(row => <li key={row.start + '-' + (row.preview || row.name)}>
          <button className={styles.row} aria-pressed={selected === row} onClick={() => choose(row)}>
            <span className={styles.meta}><time>{stamp(row.start)} – {stamp(row.end)}</time><span>{row.decision}</span></span>
            <span className={styles.name}>{row.name}<Play size={14} aria-hidden="true"/></span>
          </button>
        </li>)}</ul>
      </aside>
      {details}
    </div>
  </section>;
}
