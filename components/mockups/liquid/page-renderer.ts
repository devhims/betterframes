// Liquid glass behind a whole page. Every element marked `data-glass` that is near the
// screen becomes a glass shape; shapes close to each other melt together, and the light
// follows the pointer. Reuses the physics and the seven-pass shader chain from the vgpu
// "Liquid Layout" example (MIT, Vercel Labs).
//
// The canvas is part of the page, not fixed to the window: it is about two windows tall
// and scrolls natively with the content, so the glass never lags its elements while the
// browser scrolls on the compositor. When the window nears either edge of the canvas,
// the canvas re-anchors around it in the same frame as the redraw.
import { cancelFrame, frame as motionFrame, frameData } from 'motion';
import { clock, frame, init, surface } from 'vgpu';
import { clamp, createDynamics, MAX_PRIMS } from './liquid-dynamics';
import { createPipeline, DEFAULT_LOOK } from './liquid-pipeline';

const LIGHT_HEIGHT = 420;
// Hover tiles over the element marked data-glass-tiles (the homepage hero): square size
// in CSS px, and the easing per 60 fps frame, after the hero canvas on aceternity.com.
const TILE_BOX = 64;
const TILE_FOLLOW = 0.12;
const TILE_RISE = 0.07;
const TILE_FALL = 0.03;
// Share of the way per 60 fps frame, scaled to this frame's length.
const perFrame = (rate: number, dt: number) => 1 - Math.pow(1 - rate, dt * 60);
// Canvas height in windows, capped in CSS px to bound GPU cost.
const SPAN = 2;
const MAX_SPAN_PX = 2200;
const ids = new WeakMap();
let nextId = 0;
const idFor = (el) => {
  if (!ids.has(el)) ids.set(el, 'g' + nextId++);
  return ids.get(el);
};

// Samples are in canvas coordinates. Elements and canvas scroll together, so these only
// change when an element really moves. Each element's swell-in entrance plays once.
interface GlassSample {
  id:string; instant:boolean; layer:"panel" | "grid"; cx:number; cy:number; hw:number; hh:number;
  rotation:number; offsetX:number; offsetY:number; scale:number; hue:number; present:boolean; hovered:boolean; cardHighlight:boolean; lifted:boolean;
}
function sampleGlass(root: HTMLElement, origin: Pick<DOMRect,"left"|"top"|"width"|"height">, entered: Set<string>, gentleMotion: boolean, canHover: boolean) {
  const samples: GlassSample[] = [];
  for (const el of root.querySelectorAll<HTMLElement>('[data-glass]')) {
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    const top = rect.top - origin.top;
    if (top + rect.height < -80 || top > origin.height + 80) continue;
    const id = idFor(el);
    const raised = el.dataset.glass === 'panel';
    samples.push({
      id,
      instant: entered.has(id),
      layer: raised ? 'panel' : 'grid',
      cx: rect.left - origin.left + rect.width / 2,
      cy: top + rect.height / 2,
      hw: rect.width / 2,
      hh: rect.height / 2,
      rotation: 0,
      offsetX: 0,
      offsetY: 0,
      scale: 1,
      hue: el.dataset.glass === 'warm' ? 1 : 0,
      present: true,
      hovered: el.matches(':hover'),
      cardHighlight: gentleMotion && el.hasAttribute('data-glass-card') &&
        ((canHover && el.matches(':hover')) || el.matches(':focus-visible, :has(:focus-visible)')),
      lifted: raised,
    });
    entered.add(id);
    if (samples.length >= MAX_PRIMS) break;
  }
  return samples;
}

export function createPageRenderer({ canvas, host, variant = 0, gentleMotion = false, softEntrance = false, onError }) {
  let disposed = false, ticking = false;
  let gpu, output, pipeline, dynamics;
  let time = 0;
  let pointer: {x:number; y:number; idle:number; hover:boolean} | null = null;
  // The tiles' cursor in grid px eases after the pointer; its reach grows with speed.
  const tileCursor = { x: 0, y: 0, reach: 0.6, placed: false };
  let anchor = -1;
  let background = variant;
  const entered = new Set<string>();
  const light = { x: 0, y: 0, placed: false };
  const hoverDevice = matchMedia('(any-hover: hover)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onMove = (e) => { pointer = { x: e.clientX, y: e.clientY, idle: 0, hover: e.pointerType !== 'touch' }; };
  const onLeave = () => { pointer = null; };

  // Keeps the window inside the canvas. Returns true when the canvas moved.
  const placeCanvas = () => {
    const height = Math.min(Math.round(innerHeight * SPAN), MAX_SPAN_PX);
    if (canvas.style.height !== height + 'px') canvas.style.height = height + 'px';
    const hostTop = host.getBoundingClientRect().top + scrollY;
    const view = scrollY - hostTop;
    const margin = Math.min(innerHeight * 0.25, (height - innerHeight) / 2);
    const limit = Math.max(0, host.scrollHeight - height);
    const topOk = anchor === 0 || view >= anchor + margin;
    const bottomOk = anchor === limit || view + innerHeight <= anchor + height - margin;
    if (anchor >= 0 && topOk && bottomOk) return false;
    anchor = Math.round(clamp(view - (height - innerHeight) / 2, 0, limit));
    canvas.style.transform = `translateY(${anchor}px)`;
    return true;
  };

  // Measures the tile grid over the hero and moves its cursor. Coordinates are page px,
  // measured from the top of the host, which is where the canvas offset counts from.
  const measureTiles = (origin: {left:number; top:number; width:number; height:number}, dt: number) => {
    const hero = host.querySelector('[data-glass-tiles]');
    if (!hero || !hoverDevice.matches || reduced) return null;
    const rect = hero.getBoundingClientRect();
    if (rect.width < TILE_BOX || rect.bottom < origin.top || rect.top > origin.top + origin.height) { tileCursor.placed = false; return null; }
    const hostTop = origin.top - anchor;
    const cols = Math.ceil(rect.width / TILE_BOX), rows = Math.ceil(rect.height / TILE_BOX);
    const x = rect.left - origin.left - (cols * TILE_BOX - rect.width) / 2;
    const y = rect.top - hostTop;
    const width = cols * TILE_BOX, height = rows * TILE_BOX;
    // Off the hero, the cursor rests far above it, so the squares settle back down.
    const at = pointer?.hover && pointer.x >= rect.left && pointer.x <= rect.right && pointer.y >= rect.top && pointer.y <= rect.bottom ? pointer : null;
    const goalX = at ? at.x - origin.left - x : width / 2;
    const goalY = at ? at.y - hostTop - y : -height;
    if (!tileCursor.placed) Object.assign(tileCursor, { x: width / 2, y: -height, reach: 0.6, placed: true });
    const follow = perFrame(TILE_FOLLOW, dt);
    tileCursor.x += (goalX - tileCursor.x) * follow;
    tileCursor.y += (goalY - tileCursor.y) * follow;
    const diagonal = Math.hypot(width, height);
    const lag = Math.hypot(goalX - tileCursor.x, goalY - tileCursor.y);
    tileCursor.reach += (0.4 + clamp(lag / diagonal * 6, 0, 1.4) - tileCursor.reach) * perFrame(0.06, dt);
    return {
      x, y, box: TILE_BOX, cols, rows,
      fadeFrom: height * 0.35, fadeTo: height * 0.95,
      pointer: [tileCursor.x, tileCursor.y] as [number, number],
      // Only the squares around the pointer: about 1.6 squares at rest, 3 when moving fast.
      radius: TILE_BOX * (1.2 + tileCursor.reach),
      rise: perFrame(TILE_RISE, dt), fall: perFrame(TILE_FALL, dt),
    };
  };

  const render = () => {
    if (disposed || !gpu || !output || !pipeline || !dynamics) return;
    const dt = clamp(frameData.delta, 0, 50) / 1e3;
    clock(gpu).advance(dt);
    time += dt;
    const moved = placeCanvas();
    const rect = canvas.getBoundingClientRect();
    const origin = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    if (origin.width < 1 || origin.height < 1) return;
    const samples = sampleGlass(host, origin, entered, gentleMotion, hoverDevice.matches);
    // A re-anchor shifts every shape at once; move them without flinging the liquid.
    const liquid = dynamics.update(samples, dt, [origin.width, origin.height], moved);

    // The light orbits slowly near the top of the window, or follows the pointer.
    const orbit = time * (reduced ? 0.05 : 0.18);
    let tx = origin.width * (0.5 + 0.35 * Math.cos(orbit));
    let ty = -origin.top + innerHeight * (0.2 + 0.1 * Math.sin(orbit * 1.6));
    if (pointer && (pointer.idle += dt) < 4) { tx = pointer.x - origin.left; ty = pointer.y - origin.top; }
    if (!light.placed || moved) Object.assign(light, { x: tx, y: ty, placed: true });
    const follow = 1 - Math.exp(-dt / (pointer ? 0.12 : 0.8));
    light.x += (tx - light.x) * follow;
    light.y += (ty - light.y) * follow;

    const tiles = gentleMotion ? measureTiles(origin, dt) : null;
    pipeline.update({ liquid, light: [light.x, light.y, LIGHT_HEIGHT], dim: 0, offset: anchor, screen: innerHeight, variant: background, tiles });
    const target = output, chain = pipeline;
    frame(gpu, (f) => chain.encode(f, target));
  };
  const tick = () => {
    try { render(); } catch (error) { dispose(); onError?.(error); }
  };
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (ticking) cancelFrame(tick);
    removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    try { gpu?.dispose(); } catch { /* already gone */ }
  };
  const ready = (async () => {
    placeCanvas();
    const next = await init();
    if (disposed) { next.dispose(); return; }
    gpu = next;
    output = surface(gpu, canvas, { dpr: [1, 1.5] });
    dynamics = createDynamics({ smoothness: 1.4, reducedMotion: reduced, gentleMotion, softEntrance });
    // No vignette: it is tied to the canvas, which re-anchors as the page scrolls.
    pipeline = createPipeline(gpu, output.size, output.dpr, { ...DEFAULT_LOOK, vignette: 0 });
    await pipeline.prewarm(output);
    if (disposed) return;
    output.onResize(({ width, height, dpr }) => pipeline.resize([width, height], dpr));
    addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    motionFrame.postRender(tick, true);
    ticking = true;
  })();
  ready.catch(() => dispose());
  // Switches the background without restarting the GPU.
  const setVariant = (next) => { background = next; };
  return { ready, dispose, setVariant };
}
