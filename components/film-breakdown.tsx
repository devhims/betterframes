'use client';

import {useEffect, useState} from 'react';
import {Play} from 'lucide-react';
import {readFilmHash, segmentHash} from '../lib/film-segment';
import styles from './film-breakdown.module.css';

type Beat = {start: number; end: number; name: string; note: string; layerId?: string; pick?: boolean};
type Breakdown = {objective: string; sequences: Beat[]; segments: Beat[]};

export default function FilmBreakdown({review}: {review: Breakdown}) {
  const [active, setActive] = useState<Beat | null>(null);
  const [chapters, setChapters] = useState(true);
  const shots = review.segments.filter(row => row.pick);
  const rows = [...review.segments, ...review.sequences];
  useEffect(() => {
    function select() {
      const {row} = readFilmHash(location.hash, [...review.segments, ...review.sequences]);
      setActive(row);
      if (row) setChapters(review.sequences.includes(row));
    }
    select();
    window.addEventListener('hashchange', select);
    return () => window.removeEventListener('hashchange', select);
  }, [review]);
  return <section className={styles.breakdown} aria-labelledby="film-breakdown">
    <h2 id="film-breakdown">Inside the film</h2>
    <p>{review.objective}</p>
    <div className="mk-pill-tabs">
      <button aria-pressed={chapters} onClick={() => setChapters(true)}>Sequences <span>{review.sequences.length}</span></button>
      <button aria-pressed={!chapters} onClick={() => setChapters(false)}>Components <span>{shots.length}</span></button>
    </div>
    <ol>{(chapters ? review.sequences : shots).map(row => (
      <li key={row.layerId}>
        <a href={segmentHash(row, rows)} aria-current={active === row ? 'true' : undefined}
          onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            document.querySelector('.film-screen-frame')?.scrollIntoView({block:'center'});
          }}>
          <time>{row.start.toFixed(2)}–{row.end.toFixed(2)} s</time>
          <div><strong>{row.name}</strong><p>{row.note}</p></div>
          <Play aria-hidden="true" size={15}/>
        </a>
      </li>
    ))}</ol>
  </section>;
}
