'use client';
import { useEffect, useRef, useState } from 'react';
import './liquid-page.css';
import {publishedPreview} from '../../../lib/preview-media.ts';

const backdrop = publishedPreview('/component-previews/bg-studio.png');

export default function LiquidPage({ children, homepage = false, staticGlass = false, filmCatalog = false }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState('css');
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    if (staticGlass) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setMode('css');
      setReduceMotion(preference.matches);
    };
    sync();
    preference.addEventListener('change', sync);
    return () => {
      preference.removeEventListener('change', sync);
    };
  }, [staticGlass]);

  useEffect(() => {
    if (staticGlass || reduceMotion) return;
    if (!navigator.gpu) { setMode('fallback'); return; }
    let active = true;
    let renderer;
    function fallback() {
      if (active) setMode('fallback');
    }
    async function start() {
      const {createPageRenderer} = await import('./page-renderer');
      if (!active) return;
      renderer = createPageRenderer({canvas:canvas.current, host:root.current, filmCatalog, onError:fallback});
      await renderer.ready;
      if (active) setMode('gpu');
    }
    start().catch(fallback);
    return () => {
      active = false;
      renderer?.dispose();
    };
  }, [reduceMotion, staticGlass, filmCatalog]);

  return <div ref={root} style={homepage ? {'--home-poster':'url('+backdrop+')'} : undefined} className={'lq-page is-' + (!staticGlass && mode === 'gpu' && !reduceMotion ? 'gpu' : 'css') + (homepage ? ' lq-home' : '') + (filmCatalog ? ' lq-film-catalog' : '')}>
    {homepage && !staticGlass && mode === 'fallback' && !reduceMotion &&
      <video className="lq-home-film" aria-hidden="true" muted autoPlay loop playsInline
        poster={backdrop} src={publishedPreview('/component-previews/bg-studio.mp4')}/>}
    {!staticGlass && <canvas ref={canvas} className="lq-page-canvas" aria-hidden="true"/>}
    <div className="lq-page-content">{children}</div>
  </div>;
}
