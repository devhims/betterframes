// Observe the preview surface itself so tall cards can play on small screens.
import {useEffect, useState} from 'react';

// At a brisk 3,000px/s this leaves roughly half a second to fetch the opening.
const lookAhead = 1600;
export const catalogBatchMargin = `0px 0px ${lookAhead + 400}px`;

export function useCatalogPreviewRanges(container: React.RefObject<HTMLElement | null>, items: unknown, limit: number | null, view: string) {
  const [margin, setMargin] = useState('320px 0px');
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    let lastY = window.scrollY;
    function followScroll() {
      const y = window.scrollY;
      // Ignore small reversals from trackpad jitter.
      if (Math.abs(y - lastY) < 48) return;
      setMargin(y > lastY ? `320px 0px ${lookAhead}px` : `${lookAhead}px 0px 320px`);
      lastY = y;
    }
    setMargin(`320px 0px ${lookAhead}px`);
    window.addEventListener('scroll', followScroll, {passive:true});
    return () => window.removeEventListener('scroll', followScroll);
  }, []);
  const inPlaybackRange = useVisiblePreviews(container, items, limit, view, 0, '64px 0px');
  const nearby = useVisiblePreviews(container, items, limit, view, 0, margin);
  return {inPlaybackRange, nearby};
}

export function useVisiblePreviews(container: React.RefObject<HTMLElement | null>, items?: unknown, limit?: number | null, view?: string, threshold = 0.5, rootMargin = '0px') {
  const [visible, setVisible] = useState<string[]>([]);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const surfaces = items ? [...root.querySelectorAll<HTMLElement>('[data-preview-id]')] : [root];
    const inView = new Set<Element>();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function update() {
      setVisible(document.hidden || motion.matches ? [] :
        surfaces.filter(el => inView.has(el)).map(el => el.dataset.previewId || 'detail'));
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      update();
    }, {threshold, rootMargin});
    surfaces.forEach(el => observer.observe(el));
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [container, items, limit, view, threshold, rootMargin]);
  return visible;
}
