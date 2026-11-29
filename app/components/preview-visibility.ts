// Observe the preview surface itself so tall cards can play on small screens.
import {useCallback, useEffect, useState} from 'react';

// Give poster images a head start while a fling passes over video previews.
const lookAhead = 1600;
export const catalogBatchMargin = `0px 0px ${lookAhead + 400}px`;

export function useCatalogPreviewRanges(container: React.RefObject<HTMLElement | null>, items: unknown,
  limit: number | null, view: string, paused: boolean, clips?: ReadonlySet<string>) {
  const [direction, setDirection] = useState(1);
  const [fast, setFast] = useState(false);
  const [saveData, setSaveData] = useState(true);
  useEffect(() => {
    setSaveData(Boolean(navigator.connection?.saveData));
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    function followScroll() {
      const y = window.scrollY;
      const distance = y - lastY;
      if (Math.abs(distance) < 16) return;
      const now = performance.now();
      setDirection(Math.sign(distance));
      setFast(Math.abs(distance) / Math.max(1, now - lastTime) > 1.2);
      clearTimeout(timer);
      timer = setTimeout(() => setFast(false), 100);
      lastY = y;
      lastTime = now;
    }
    window.addEventListener('scroll', followScroll, {passive:true});
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', followScroll);
    };
  }, []);
  const margin = direction > 0 ? `320px 0px ${lookAhead}px` : `${lookAhead}px 0px 320px`;
  const inPlaybackRange = useVisiblePreviews(container, items, limit, view, 0, '0px', true);
  const nearby = useVisiblePreviews(container, items, limit, view, 0, margin);
  const [ready, setReady] = useState(() => new Set<string>());
  // A slot is released when playback begins or fails. Forget it when the element is detached.
  const markReady = useCallback((id: string, value: boolean) => {
    setReady(previous => {
      if (previous.has(id) === value) return previous;
      const next = new Set(previous);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const visibleClips = inPlaybackRange.filter(id => !clips || clips.has(id));
  const videos = new Set(visibleClips.filter(id => ready.has(id)));
  if (!paused) {
    const waiting = visibleClips.filter(id => !ready.has(id));
    // During a fling, only spend a startup slot on the most prominent visible clip.
    const starts = fast ? visibleClips.slice(0, 1) : waiting.slice(0, 2);
    for (const id of starts) videos.add(id);
    if (!fast && !saveData && !waiting.length && inPlaybackRange.length) {
      const ordered = direction > 0 ? nearby : nearby.slice().reverse();
      const lastVisible = ordered.reduce((last, id, index) => inPlaybackRange.includes(id) ? index : last, -1);
      if (lastVisible >= 0) {
        const ahead = ordered.slice(lastVisible + 1);
        const next = ahead.find(id => !clips || clips.has(id));
        if (next) videos.add(next);
      }
    }
  }
  return {inPlaybackRange, nearby, videos, markReady};
}

export function useVisiblePreviews(container: React.RefObject<HTMLElement | null>, items?: unknown, limit?: number | null, view?: string, threshold = 0.5, rootMargin = '0px', prioritizeCenter = false) {
  const [visible, setVisible] = useState<string[]>([]);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const surfaces = items ? [...root.querySelectorAll<HTMLElement>('[data-preview-id]')] : [root];
    const inView = new Set<Element>();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function update() {
      if (document.hidden || motion.matches) { setVisible([]); return; }
      const intersecting = surfaces.filter(el => inView.has(el));
      if (prioritizeCenter) {
        const ranked = intersecting.map(el => {
          const {top, bottom} = el.getBoundingClientRect();
          return {el, distance: Math.abs((top + bottom - window.innerHeight) / 2)};
        });
        ranked.sort((a, b) => a.distance - b.distance);
        setVisible(ranked.map(({el}) => el.dataset.previewId!));
      } else {
        setVisible(intersecting.map(el => el.dataset.previewId || 'detail'));
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      update();
    }, {threshold: prioritizeCenter ? [0, 0.5, 1] : threshold, rootMargin});
    surfaces.forEach(el => observer.observe(el));
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [container, items, limit, view, threshold, rootMargin, prioritizeCenter]);
  return visible;
}
