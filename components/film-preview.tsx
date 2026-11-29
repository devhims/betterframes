'use client';
import {createContext, useContext, useRef, useState} from 'react';
import {Pause, Play} from 'lucide-react';
import {useCatalogPreviewRanges} from '../app/components/preview-visibility';
import CatalogPreviewVideo from './catalog-preview-video';

const Playback = createContext<(ReturnType<typeof useCatalogPreviewRanges> & {paused:boolean; setPaused:React.Dispatch<React.SetStateAction<boolean>>}) | null>(null);

export function FilmPreviewGroup({children, revision, view, className}) {
  const root = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const ranges = useCatalogPreviewRanges(root, revision || 'empty', null, view, paused);
  return <Playback.Provider value={{...ranges, paused, setPaused}}>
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
  storyboard?: string;
};

export function FilmPreviewMedia({film, eager = false, sizes}: {film: FilmMedia; eager?: boolean; sizes?: string}) {
  const playback = useContext(Playback);
  const card = film.cardPoster;
  const source = card ? card.base + '.' + card.widths.at(-1) + '.webp' : film.poster;
  const srcSet = card?.widths.map(width => card.base + '.' + width + '.webp ' + width + 'w').join(', ');
  const nearby = playback?.nearby.includes(film.id);
  const poster = <img alt="" loading={eager || nearby ? 'eager' : 'lazy'} src={source} srcSet={srcSet} sizes={srcSet ? sizes : undefined}/>;
  if (!playback) return <>{poster}{film.storyboard && <span className="board" style={{'--board':'url("'+film.storyboard+'")'}}/>}</>;
  const inPlaybackRange = playback.inPlaybackRange.includes(film.id);
  return <span className="film-preview-media" data-preview-id={film.previewClip ? film.id : undefined}>
    {poster}
    {film.previewClip && playback.videos.has(film.id) &&
      <CatalogPreviewVideo key={film.previewClip} src={film.previewClip} id={film.id} markReady={playback.markReady} inPlaybackRange={inPlaybackRange} paused={playback.paused}/>}
  </span>;
}
