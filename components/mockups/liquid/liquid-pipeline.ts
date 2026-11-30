// Adapted from the vgpu "Liquid Layout" example (https://vgpu.sh/examples/liquid-layout, MIT, Vercel Labs).
// Type annotations and comments were stripped when converting from TypeScript; see the original for notes.
import { effect, pingPong, sampler, target } from "vgpu";
import { MAX_PRIMS } from "./liquid-dynamics";
import backdropWgsl from "./shaders/backdrop.mjs";
import blurWgsl from "./shaders/blur.mjs";
import brightWgsl from "./shaders/bright.mjs";
import compositeWgsl from "./shaders/composite.mjs";
import fieldWgsl from "./shaders/field.mjs";
import shadeWgsl from "./shaders/shade.mjs";
import tilesWgsl from "./shaders/tiles.mjs";
const CLEAR = [0, 0, 0, 1];
const FORMAT = "rgba16float";
const PRIM_VECTORS = MAX_PRIMS * 4;
const BLOOM_DIVISOR = 4;
const BACKDROP_DIVISOR = 2;
const BLURS = [
  { direction: [1, 0], radius: 0.6 },
  { direction: [0, 1], radius: 0.6 }
];
// Better Frames hover tiles: the hero grid the page renderer measures each frame.
interface TileInput {
  // Grid top-left on the page (CSS px), square size and grid size in squares.
  x: number; y: number; box: number; cols: number; rows: number;
  // Where (grid px from the top) the tiles start and finish fading out.
  fadeFrom: number; fadeTo: number;
  // Pointer in grid px, cone radius, and this frame's easing up and down.
  pointer: [number, number]; radius: number; rise: number; fall: number;
}
const DEFAULT_LOOK = {
  refraction: 8,
  dispersion: 0.02,
  lens: 20,
  bloom: 0.06,
  exposure: 1
};
function cssSize(size: readonly number[], dpr: number): [number, number] {
  const ratio = Math.max(dpr, 1e-3);
  return [Math.max(1, Math.round(size[0] / ratio)), Math.max(1, Math.round(size[1] / ratio))];
}
function scaled(size: readonly number[], divisor: number): [number, number] {
  return [Math.max(1, Math.round(size[0] / divisor)), Math.max(1, Math.round(size[1] / divisor))];
}
function createPipeline(gpu, size, dpr, initialLook: typeof DEFAULT_LOOK & {vignette?:number} = DEFAULT_LOOK) {
  let look = { ...initialLook };
  let ratio = dpr;
  let css = cssSize(size, dpr);
  const targets = {
    // Better Frames: the moving background is soft, so it renders at half resolution.
    backdrop: target(gpu, { size: scaled(size, BACKDROP_DIVISOR), format: FORMAT, label: "liquid-layout-backdrop" }),
    field: target(gpu, { size: css, format: FORMAT, label: "liquid-layout-field" }),
    scene: target(gpu, { size, format: FORMAT, label: "liquid-layout-scene" }),
    bloom: [
      target(gpu, { size: scaled(size, BLOOM_DIVISOR), format: FORMAT, label: "liquid-layout-bloom-a" }),
      target(gpu, { size: scaled(size, BLOOM_DIVISOR), format: FORMAT, label: "liquid-layout-bloom-b" })
    ]
  };
  const blurSources = [targets.bloom[0], targets.bloom[1]];
  // One texel per hero square; resized to the grid as the hero changes size.
  const tileState = pingPong(gpu, 1, 1, { format: FORMAT, label: "liquid-layout-tiles" });
  let tileSize: [number, number] = [1, 1];
  let tileReset = 1;
  let tilesOn = false;
  const samp = sampler(gpu, {
    minFilter: "linear",
    magFilter: "linear",
    addressModeU: "clamp-to-edge",
    addressModeV: "clamp-to-edge"
  });
  const vectorViews = (length: number) => {
    let source: Float32Array | null = null;
    let list: Float32Array[] = [];
    return (data: Float32Array) => {
      if (data !== source) {
        source = data;
        list = Array.from({ length }, (_, i) => data.subarray(i * 4, i * 4 + 4));
      }
      return list;
    };
  };
  const views = vectorViews(PRIM_VECTORS);
  const effects = {
    backdrop: effect(gpu, backdropWgsl, {
      label: "liquid-layout-backdrop",
      set: { backdrop: { viewport: css, time: 0, dim: 0, dpr, offset: 0, screen: css[1], variant: 0 } }
    }),
    field: effect(gpu, fieldWgsl, {
      label: "liquid-layout-field",
      set: { field: { viewport: css, count: 0, time: 0, prims: views(new Float32Array(PRIM_VECTORS * 4)) } }
    }),
    shade: effect(gpu, shadeWgsl, {
      label: "liquid-layout-shade",
      set: {
        fieldTex: targets.field,
        backdropTex: targets.backdrop,
        samp,
        shade: {
          viewport: css,
          fieldTexel: targets.field.texelSize,
          light: [css[0] * 0.3, css[1] * 0.2, 420],
          dpr,
          refraction: look.refraction,
          dispersion: look.dispersion,
          lens: look.lens,
          gridDim: 0,
          panelHue: 0,
          panelEnergy: 0,
          reflectionA: [0, 0, 0, 0],
          reflectionB: [0, 0, 0, 0],
          panelLift: 0,
          offset: 0,
          tileGrid: [0, 0, 0, 0],
          tileSpan: [0, 0, 0, 0]
        },
        tileTex: tileState.read
      }
    }),
    tiles: effect(gpu, tilesWgsl, {
      label: "liquid-layout-tiles",
      set: { prev: tileState.read, tiles: { pointer: [0, -1e4], radius: 1, box: 36, rise: 0, fall: 0, reset: 1 } }
    }),
    bright: effect(gpu, brightWgsl, {
      label: "liquid-layout-bright",
      set: { src: targets.scene, samp, bright: { texelSize: targets.scene.texelSize, threshold: 1, smoothing: 0.5 } }
    }),
    blur: BLURS.map(
      (options, i) => effect(gpu, blurWgsl, {
        label: `liquid-layout-blur-${i}`,
        set: { src: blurSources[i], samp, blur: { ...options, texelSize: [1, 1] } }
      })
    ),
    composite: effect(gpu, compositeWgsl, {
      label: "liquid-layout-composite",
      set: {
        scene: targets.scene,
        bloomTex: targets.bloom[0],
        samp,
        composite: { aspect: size[0] / Math.max(1, size[1]), bloom: look.bloom, exposure: look.exposure, vignette: initialLook.vignette ?? 0.16 }
      }
    })
  };
  const bind = (outputSize) => {
    effects.backdrop.set({ backdrop: { viewport: css, dpr: ratio } });
    effects.field.set({ field: { viewport: css } });
    effects.shade.set({ shade: { viewport: css, fieldTexel: targets.field.texelSize, dpr: ratio } });
    effects.bright.set({ bright: { texelSize: targets.scene.texelSize } });
    effects.blur.forEach((blur, i) => blur.set({ blur: { texelSize: blurSources[i].texelSize } }));
    effects.composite.set({ composite: { aspect: outputSize[0] / Math.max(1, outputSize[1]) } });
  };
  bind(size);
  return {
    resize(nextSize, nextDpr) {
      ratio = nextDpr;
      css = cssSize(nextSize, nextDpr);
      targets.backdrop.resize(scaled(nextSize, BACKDROP_DIVISOR));
      targets.field.resize(css);
      targets.scene.resize(nextSize);
      targets.bloom[0].resize(scaled(nextSize, BLOOM_DIVISOR));
      targets.bloom[1].resize(scaled(nextSize, BLOOM_DIVISOR));
      bind(nextSize);
    },
    setLook(next) {
      look = { ...look, ...next };
      effects.shade.set({ shade: { refraction: look.refraction, dispersion: look.dispersion, lens: look.lens } });
      effects.composite.set({ composite: { bloom: look.bloom, exposure: look.exposure } });
    },
    update(input: { liquid: any; light: number[]; dim: number; offset?: number; screen?: number; variant?: number; tiles?: TileInput | null }) {
      const { liquid } = input;
      const tiles = input.tiles;
      tilesOn = !!tiles;
      if (tiles) {
        const size: [number, number] = [Math.max(1, tiles.cols), Math.max(1, tiles.rows)];
        if (size[0] !== tileSize[0] || size[1] !== tileSize[1]) {
          tileSize = size;
          tileState.read.resize(size);
          tileState.write.resize(size);
          tileReset = 1;
        }
        effects.tiles.set({ tiles: { pointer: tiles.pointer, radius: tiles.radius, box: tiles.box, rise: tiles.rise, fall: tiles.fall, reset: tileReset } });
        tileReset = 0;
      }
      const lens = Math.max(4, Math.min(look.lens, liquid.minCorner - 1));
      effects.backdrop.set({ backdrop: { time: liquid.flow, dim: input.dim, offset: input.offset ?? 0, screen: input.screen ?? css[1], variant: input.variant ?? 0 } });
      effects.field.set({ field: { count: liquid.count, time: liquid.flow, prims: views(liquid.data) } });
      effects.shade.set({
        shade: {
          light: input.light,
          reflectionA: liquid.reflectionA,
          reflectionB: liquid.reflectionB,
          gridDim: input.dim,
          panelHue: liquid.panelHue,
          panelEnergy: liquid.panelEnergy,
          panelLift: liquid.panelLift,
          offset: input.offset ?? 0,
          tileGrid: tiles ? [tiles.x, tiles.y, tiles.box, 1] : [0, 0, 0, 0],
          tileSpan: tiles ? [tileSize[0], tileSize[1], tiles.fadeFrom, tiles.fadeTo] : [0, 0, 0, 0],
          lens,
          // The bend narrows with the bezel, so a small card's edge still
          // magnifies instead of mirroring.
          refraction: look.refraction * lens / look.lens
        }
      });
    },
    encode(currentFrame, output) {
      currentFrame.pass({ target: targets.backdrop, clear: CLEAR }, (pass) => pass.draw(effects.backdrop));
      currentFrame.pass({ target: targets.field, clear: CLEAR }, (pass) => pass.draw(effects.field));
      if (tilesOn) {
        effects.tiles.set({ prev: tileState.read });
        currentFrame.pass({ target: tileState.write, clear: CLEAR }, (pass) => pass.draw(effects.tiles));
        tileState.swap();
        effects.shade.set({ tileTex: tileState.read });
      }
      currentFrame.pass({ target: targets.scene, clear: CLEAR }, (pass) => pass.draw(effects.shade));
      currentFrame.pass({ target: targets.bloom[0], clear: CLEAR }, (pass) => pass.draw(effects.bright));
      currentFrame.pass({ target: targets.bloom[1], clear: CLEAR }, (pass) => pass.draw(effects.blur[0]));
      currentFrame.pass({ target: targets.bloom[0], clear: CLEAR }, (pass) => pass.draw(effects.blur[1]));
      currentFrame.pass({ target: output, clear: CLEAR }, (pass) => pass.draw(effects.composite));
    },
    async prewarm(output) {
      await Promise.all([
        effects.backdrop.compile(targets.backdrop),
        effects.field.compile(targets.field),
        effects.tiles.compile(tileState.write),
        effects.shade.compile(targets.scene),
        effects.bright.compile(targets.bloom[0]),
        effects.blur[0].compile(targets.bloom[1]),
        effects.blur[1].compile(targets.bloom[0]),
        effects.composite.compile({ colors: [output.format] })
      ]);
    }
  };
}
export {
  DEFAULT_LOOK,
  createPipeline,
  cssSize
};
