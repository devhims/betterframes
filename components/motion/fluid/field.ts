// All coordinates are local to the layer. A single device serves the prepared fields.
import { effect, frame, init, surface } from 'vgpu';

let device: ReturnType<typeof init> | undefined;
export function getDevice() {
  if (!device) {
    device = init().then(gpu => {
      gpu.lost.then(() => { device = undefined; });
      return gpu;
    });
  }
  return device;
}

// Canvas accepts CSS colors. Normalize overrides to sRGB once per distinct color.
const colors = new Map<string, number[]>();
let swatch: OffscreenCanvasRenderingContext2D | null = null;
export function rgb(color: string) {
  const cached = colors.get(color);
  if (cached) return cached;
  swatch ??= new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  if (!swatch) throw new Error("Canvas 2D is unavailable");
  swatch.clearRect(0, 0, 1, 1);
  swatch.fillStyle = color;
  swatch.fillRect(0, 0, 1, 1);
  const [r, g, b] = swatch.getImageData(0, 0, 1, 1).data;
  const channels = [r / 255, g / 255, b / 255];
  colors.set(color, channels);
  return channels;
}

export function fluidField(source: Parameters<typeof effect>[1], width: number, height: number) {
  let ready: {canvas:OffscreenCanvas; target:ReturnType<typeof surface>; gpu:Awaited<ReturnType<typeof init>>; shader:ReturnType<typeof effect>} | undefined;
  let pending: Promise<boolean> | undefined;
  function prepare() {
    if (!globalThis.navigator?.gpu) return Promise.resolve(false);
    if (!pending) pending = (async () => {
      const gpu = await getDevice();
      const canvas = new OffscreenCanvas(width, height);
      const target = surface(gpu, canvas, { autoResize: false, size: [width,height],
        alphaMode: 'premultiplied', clearColor: [0,0,0,0] });
      const shader = effect(gpu, source);
      await shader.compile(target);
      ready = { canvas, target, gpu, shader };
      gpu.lost.then(() => { ready = pending = undefined; });
      return true;
    })().catch(error => {
      console.warn('Using the Canvas 2D motion fallback.', error);
      return false;
    });
    return pending;
  }
  function paint(ctx: CanvasRenderingContext2D, time: number, first: string, second: string, x: number, y: number, w: number, h: number) {
    if (!ready) { if (!pending) void prepare(); return false; }
    const { canvas, target, gpu, shader } = ready;
    shader.set({ params: { first: [...rgb(first), time], second: [...rgb(second), 1] } });
    frame(gpu, pass => pass.pass(target, shader));
    ctx.drawImage(canvas, x, y, w, h);
    return true;
  }
  return { prepare, paint };
}
