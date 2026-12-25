'use client';
import {createContext, useContext, useMemo, useRef, useState} from 'react';
import {Pause, Play} from 'lucide-react';
import {type PreviewScheduler, useCatalogPreviewRanges, usePreviewStatus} from '../app/components/preview-visibility';
import CatalogPreviewVideo from './catalog-preview-video';

const Playback = createContext<{scheduler:PreviewScheduler; paused:boolean; setPaused:React.Dispatch<React.SetStateAction<boolean>>} | null>(null);

export function FilmPreviewGroup({children, revision, view, className}) {
  const root = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const scheduler = useCatalogPreviewRanges(root, revision || 'empty', null, view, paused);
  // A stable value keeps cards from re-rendering until their own preview state changes.
  const value = useMemo(() => ({scheduler, paused, setPaused}), [scheduler, paused]);
  return <Playback.Provider value={value}>
    <div ref={root} className={className}>{children}</div>
  </Playback.Provider>;
}

export function FilmPreviewToggle({className}) {
  const playback = useContext(Playback);
  if (!playback) return null;
  const {paused, setPaused} = playback;
  const label = paused ? 'Play film previews' : 'Pause film previews';
  return <button type="button" data-glass="" className={'film-preview-toggle ' + className}
    aria-label={label} title={label} onClick={()=>setPaused(value=>!value)}>
    {paused ? <Play size={15}/> : <Pause size={15}/>}
  </button>;
}

type FilmMedia = {
  id: string;
  poster?: string;
  cardPoster?: {base:string; widths:number[]} | null;
  previewClip?: string | null;
  featureClip?: string | null;
  storyboard?: string;
};

export function FilmPreviewMedia({film, eager = false, sizes, featured = false}: {film: FilmMedia; eager?: boolean; sizes?: string; featured?: boolean}) {
  const playback = useContext(Playback);
  const {nearby, inPlaybackRange, loadVideo} = usePreviewStatus(playback?.scheduler, film.id);
  const clip = (featured && film.featureClip) || film.previewClip;
  const card = film.cardPoster;
  const source = card ? card.base + '.' + card.widths.at(-1) + '.webp' : film.poster;
  const srcSet = card?.widths.map(width => card.base + '.' + width + '.webp ' + width + 'w').join(', ');
  const poster = <img alt="" loading={eager || nearby ? 'eager' : 'lazy'}
    fetchPriority={featured && eager ? 'high' : undefined}
    src={source} srcSet={srcSet} sizes={srcSet ? sizes : undefined}/>;
  if (!playback) return <>{poster}{film.storyboard && <span className="board" style={{'--board':'url("'+film.storyboard+'")'}}/>}</>;
  return <span className="film-preview-media" data-preview-id={clip ? film.id : undefined}>
    {poster}
    {clip && loadVideo &&
      <CatalogPreviewVideo key={clip} src={clip} id={film.id} markReady={playback.scheduler.markReady} markBuffered={playback.scheduler.markBuffered} inPlaybackRange={inPlaybackRange} paused={playback.paused}/>}
  </span>;
}
