// Observe the preview surface itself so tall cards can play on small screens.
import {useEffect, useState, useSyncExternalStore} from 'react';

// Give poster images a head start while a fling passes over video previews.
const lookAhead = 1600;
export const catalogBatchMargin = `0px 0px ${lookAhead + 400}px`;

// Each card reads one small number, so a scroll only re-renders the cards whose state changed.
export const Nearby = 1, InPlaybackRange = 2, LoadVideo = 4;
// With Data Saver, a fling waits until a clip has stayed in view this long before starting it.
// Starting the central clip at once measured faster on a throttled phone, so other visitors don't wait.
const saveDataDwell = 250;

/*
 * Schedules catalog previews outside React. Scroll speed, direction and visibility change many
 * times a second during a fling; keeping them here means the grid itself never re-renders for them.
 */
export class PreviewScheduler {
  private listeners = new Set<() => void>();
  private status = new Map<string, number>();
  private surfaces: HTMLElement[] = [];
  private visible = new Set<HTMLElement>();
  private near = new Set<HTMLElement>();
  private ready = new Set<string>();
  // Played clips stay mounted while off screen so a return scroll resumes without reloading.
  // Only fully downloaded clips stay: a partial download would keep using the connection.
  private buffered = new Set<string>();
  private lastSeen = new Map<string, number>();
  private visibleSince = new Map<HTMLElement, number>();
  private dwellTimer: ReturnType<typeof setTimeout> | undefined;
  private playback: IntersectionObserver | null = null;
  private nearbyObserver: IntersectionObserver | null = null;
  private direction = 1;
  private fast = false;
  private paused = false;
  private reduced = false;
  private saveData = false;
  private retain = 4;
  clips?: ReadonlySet<string>;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  get = (id: string) => this.status.get(id) ?? 0;

  markReady = (id: string, value: boolean) => {
    if (this.ready.has(id) === value) return;
    if (value) this.ready.add(id);
    else { this.ready.delete(id); this.buffered.delete(id); this.lastSeen.delete(id); }
    this.update();
  };

  markBuffered = (id: string) => {
    if (this.buffered.has(id)) return;
    this.buffered.add(id);
    this.update();
  };

  setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    this.update();
  }

  start(root: HTMLElement) {
    this.saveData = Boolean(navigator.connection?.saveData);
    // Phones get fewer decoders. iOS in particular limits how many videos can stay ready at once.
    this.retain = this.saveData ? 0 : matchMedia('(pointer: coarse)').matches ? 2 : 4;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = motion.matches;
    const onMotion = () => { this.reduced = motion.matches; this.update(); };
    const onVisibility = () => this.update();
    let lastY = window.scrollY, lastTime = performance.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      const y = window.scrollY, distance = y - lastY;
      if (Math.abs(distance) < 16) return;
      const now = performance.now();
      const direction = Math.sign(distance);
      const fast = Math.abs(distance) / Math.max(1, now - lastTime) > 1.2;
      lastY = y; lastTime = now;
      clearTimeout(timer);
      // Scroll events arrive every frame while moving, so three quiet frames mean the scroll has stopped.
      timer = setTimeout(() => { if (this.fast) { this.fast = false; this.update(); } }, 50);
      if (direction !== this.direction) {
        this.direction = direction;
        this.observeNearby();
      }
      if (fast !== this.fast) { this.fast = fast; this.update(); }
    };
    this.playback = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          this.visible.add(el);
          this.visibleSince.set(el, performance.now());
        } else {
          this.visible.delete(el);
          this.visibleSince.delete(el);
          this.lastSeen.set(el.dataset.previewId!, performance.now());
        }
      }
      this.update();
    }, {threshold: 0});
    this.scan(root);
    window.addEventListener('scroll', onScroll, {passive: true});
    motion.addEventListener('change', onMotion);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearTimeout(timer);
      clearTimeout(this.dwellTimer);
      this.playback?.disconnect();
      this.nearbyObserver?.disconnect();
      window.removeEventListener('scroll', onScroll);
      motion.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }

  // Called when the rendered cards change. Observers keep their state for cards that remain.
  scan(root: HTMLElement) {
    const next = [...root.querySelectorAll<HTMLElement>('[data-preview-id]')];
    const kept = new Set(next);
    for (const el of this.surfaces) if (!kept.has(el)) {
      this.playback?.unobserve(el);
      this.visible.delete(el);
      this.visibleSince.delete(el);
      this.near.delete(el);
    }
    const known = new Set(this.surfaces);
    this.surfaces = next;
    for (const el of next) if (!known.has(el)) this.playback?.observe(el);
    this.observeNearby();
  }

  private observeNearby() {
    this.nearbyObserver?.disconnect();
    this.near.clear();
    const rootMargin = this.direction > 0 ? `320px 0px ${lookAhead}px` : `${lookAhead}px 0px 320px`;
    this.nearbyObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) this.near.add(el);
        else this.near.delete(el);
      }
      this.update();
    }, {rootMargin});
    for (const el of this.surfaces) this.nearbyObserver.observe(el);
  }

  private update() {
    const next = new Map<string, number>();
    const hasClip = (id: string) => !this.clips || this.clips.has(id);
    const off = document.hidden || this.reduced;
    const nearby = off ? [] : this.surfaces.filter(el => this.near.has(el)).map(el => el.dataset.previewId!);
    const visibleEls = off ? [] : this.surfaces.filter(el => this.visible.has(el));
    // Give the clip nearest the middle of the screen the first startup slot.
    const middle = window.innerHeight / 2;
    const now = performance.now();
    const ranked = visibleEls.map(el => {
      const {top, bottom} = el.getBoundingClientRect();
      return {id: el.dataset.previewId!, distance: Math.abs((top + bottom) / 2 - middle), since: this.visibleSince.get(el) ?? now};
    }).sort((a, b) => a.distance - b.distance);
    const inRange = ranked.map(({id}) => id);
    for (const id of nearby) next.set(id, Nearby);
    for (const id of inRange) next.set(id, (next.get(id) ?? 0) | InPlaybackRange);
    const videos = new Set<string>();
    if (!this.reduced) {
      const clips = inRange.filter(hasClip);
      for (const id of clips) if (this.ready.has(id)) videos.add(id);
      if (!this.paused && !document.hidden) {
        const waiting = clips.filter(id => !this.ready.has(id));
        // During a fling, only start the most central clip. Each card it passes starts and then cancels
        // a request, so with Data Saver the clip must stay in view briefly first.
        clearTimeout(this.dwellTimer);
        if (this.fast) {
          const central = ranked.find(({id}) => hasClip(id));
          if (central && !this.ready.has(central.id)) {
            const wait = this.saveData ? central.since + saveDataDwell - now : 0;
            if (wait <= 0) videos.add(central.id);
            else this.dwellTimer = setTimeout(() => this.update(), wait);
          }
        } else for (const id of waiting.slice(0, 2)) videos.add(id);
        if (!this.fast && !this.saveData && !waiting.length && inRange.length) {
          const ordered = this.direction > 0 ? nearby : nearby.slice().reverse();
          const visible = new Set(inRange);
          const lastVisible = ordered.findLastIndex(id => visible.has(id));
          const ahead = lastVisible >= 0 && ordered.slice(lastVisible + 1).find(hasClip);
          if (ahead) videos.add(ahead);
        }
      }
      const retained = [...this.ready].filter(id => !videos.has(id) && this.buffered.has(id) && this.lastSeen.has(id))
        .sort((a, b) => this.lastSeen.get(b)! - this.lastSeen.get(a)!).slice(0, this.retain);
      for (const id of retained) videos.add(id);
    }
    for (const id of videos) next.set(id, (next.get(id) ?? 0) | LoadVideo);
    let changed = next.size !== this.status.size;
    if (!changed) for (const [id, value] of next) if (this.status.get(id) !== value) { changed = true; break; }
    this.status = next;
    if (changed) for (const listener of this.listeners) listener();
  }
}

export function useCatalogPreviewRanges(container: React.RefObject<HTMLElement | null>, items: unknown,
  limit: number | null, view: string, paused: boolean, clips?: ReadonlySet<string>) {
  const [scheduler] = useState(() => new PreviewScheduler());
  scheduler.clips = clips;
  useEffect(() => {
    const root = container.current;
    return root ? scheduler.start(root) : undefined;
  }, [container, scheduler]);
  useEffect(() => {
    if (container.current) scheduler.scan(container.current);
  }, [container, scheduler, items, limit, view, clips]);
  useEffect(() => scheduler.setPaused(paused), [scheduler, paused]);
  return scheduler;
}

export function usePreviewStatus(scheduler: PreviewScheduler | null | undefined, id: string) {
  const status = useSyncExternalStore(scheduler?.subscribe ?? noSubscribe,
    () => scheduler?.get(id) ?? 0, () => 0);
  return {nearby: Boolean(status & Nearby), inPlaybackRange: Boolean(status & InPlaybackRange), loadVideo: Boolean(status & LoadVideo)};
}
const noSubscribe = () => () => {};

export function useVisiblePreviews(container: React.RefObject<HTMLElement | null>, threshold = 0.5) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    let inView = false;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setVisible(inView && !document.hidden && !motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= threshold;
      update();
    }, {threshold});
    observer.observe(root);
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [container, threshold]);
  return visible;
}
