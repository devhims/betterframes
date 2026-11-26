'use client';
import {createContext, useContext, useRef, useState} from 'react';
import {Pause, Play} from 'lucide-react';
import {useCatalogPreviewRanges} from '../app/components/preview-visibility';
import CatalogPreviewVideo from './catalog-preview-video';

const Playback = createContext<(ReturnType<typeof useCatalogPreviewRanges> & {paused:boolean; setPaused:React.Dispatch<React.SetStateAction<boolean>>}) | null>(null);

export function FilmPreviewGroup({children, revision, view, className}) {
  const root = useRef<HTMLDivElement | null>(null);
  const ranges = useCatalogPreviewRanges(root, revision || 'empty', null, view);
  const [paused, setPaused] = useState(false);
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

export function FilmPreviewMedia({film, eager = false}) {
  const playback = useContext(Playback);
  const poster = <img alt="" loading={eager ? 'eager' : 'lazy'} src={film.poster}/>;
  if (!playback) return <>{poster}{film.storyboard && <span className="board" style={{'--board':'url("'+film.storyboard+'")'}}/>}</>;
  const inPlaybackRange = playback.inPlaybackRange.includes(film.id);
  return <span className="film-preview-media" data-preview-id={film.previewClip ? film.id : undefined}>
    {poster}
    {film.previewClip && (inPlaybackRange || playback.nearby.includes(film.id)) &&
      <CatalogPreviewVideo key={film.previewClip} src={film.previewClip} poster={film.poster} inPlaybackRange={inPlaybackRange} paused={playback.paused}/>}
  </span>;
}
