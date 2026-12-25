// Verification Sweep Backdrop

// components/motion/scenes/shot-graphics.mjs
function ease(t, a, b) {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}

// lib/font-catalog.mjs
var inter = { src: "/fonts/inter/variable.woff2", license: "/fonts/inter/OFL.txt", weights: [100, 900] };
var geist = { license: "/video2ctx/OFL.txt", weights: [100, 900] };
var fontCatalog = [
  { ...inter, name: "Inter Display", role: "Headlines", opticalSize: 32, sampleWeight: 500 },
  { ...inter, name: "Inter", role: "Interface text", opticalSize: 14, sampleWeight: 400 },
  { ...geist, name: "Geist", role: "Geometric sans", src: "/video2ctx/Geist.woff2", sampleWeight: 500 },
  { name: "DM Sans", role: "Rounded sans", src: "/fonts/dmsans/variable.woff2", license: "/fonts/dmsans/OFL.txt", weights: [100, 1e3], sampleWeight: 500 },
  { name: "Bricolage Grotesque", role: "Expressive display", src: "/fonts/bricolagegrotesque/variable.woff2", license: "/fonts/bricolagegrotesque/OFL.txt", weights: [200, 800], sampleWeight: 700 },
  { name: "Barlow Condensed", role: "Condensed headlines", src: "/fonts/barlowcondensed/600.woff2", license: "/fonts/barlowcondensed/OFL.txt", weights: [600, 600], sampleWeight: 600 },
  { name: "Instrument Serif", role: "Editorial serif", src: "/fonts/instrumentserif/400.woff2", license: "/fonts/instrumentserif/OFL.txt", weights: [400, 400], sampleWeight: 400 },
  { name: "Lato", role: "Humanist interface text", src: "/fonts/lato/400.woff2", cuts: [["/fonts/lato/400.woff2", 400], ["/fonts/lato/700.woff2", 700], ["/fonts/lato/900.woff2", 900]], license: "/fonts/lato/OFL.txt", weights: [400, 900], sampleWeight: 400 },
  { ...geist, name: "Geist Mono", role: "Code and metrics", src: "/video2ctx/GeistMono.woff2", sampleWeight: 400 },
  { ...geist, name: "Geist Pixel Grid", role: "Pixel display", src: "/video2ctx/GeistPixel.woff2", weights: [500, 500], sampleWeight: 500 }
];

// components/motion/fonts/catalog-loader.mjs
var catalogFamily = (name) => '"BF ' + name + '", sans-serif';

// components/motion/films/support/run-trace.mjs
var family = catalogFamily("Geist Mono");
var mix = (a, b, t) => a + (b - a) * t;
var credit = {
  id: "TM3ToSRY8GE",
  film: "Workers IO - Software Verification",
  creator: "Chai",
  company: "Workers IO",
  page: "/films/TM3ToSRY8GE/",
  video: "https://www.youtube.com/watch?v=TM3ToSRY8GE"
};
function stage(ctx, background) {
  if (!background || background === "transparent") return;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 640, 360);
  const shade = ctx.createRadialGradient(320, 180, 0, 320, 180, 365);
  shade.addColorStop(0, "#ffffff08");
  shade.addColorStop(1, "#00000021");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 640, 360);
}

// components/motion/films/verification-sweep-backdrop.mjs
var start = 1490;
var end = 1798;
var defaults = { background: "#0c1014", cell: "#669ab5", verified: "#3a9a71", scan: "#82f5a2", columns: 9, horizon: 0.31 };
var component = {
  id: "verification-sweep-backdrop",
  name: "Verification Sweep Backdrop",
  category: "Backgrounds",
  type: "Perspective scan",
  description: "Rows of colored event traces settle into a receding plane. A luminous verification band runs from the foreground to the horizon and leaves the tiles checked.",
  appearance: ["Dark", "Geometric"],
  roles: ["Background", "Feature reveal"],
  motion: ["Tilt", "Sweep", "Depth"],
  tags: ["background", "verification", "migration", "progress", "scan", "grid", "horizon", "traces"],
  source: { ...credit, startFrame: start, endFrame: end - 1, startSeconds: start / 60, endSeconds: end / 60 },
  fps: 60,
  frames: end - start + 24,
  posterFrame: 161,
  presets: [{ id: "source", name: "Verified runs", defaults: {} }, { id: "migration", name: "Migration progress", defaults: {
    background: "#111124",
    cell: "#938cc2",
    verified: "#697cc3",
    scan: "#b5d4ff",
    columns: 13,
    horizon: 0.39
  } }]
};
var cache = /* @__PURE__ */ new WeakMap();
var sheetWidth = 1080;
var sheetHeight = 340;
var depthScale = 270;
function surface(ctx, width, height) {
  const canvas = ctx.canvas.ownerDocument?.createElement("canvas") ?? new OffscreenCanvas(width, height);
  canvas.width = width;
  canvas.height = height;
  return canvas;
}
function projectPlane(ctx, cell, columns, ratio) {
  const canvas = surface(ctx, Math.ceil(sheetWidth * ratio), Math.ceil(sheetHeight * ratio));
  const c = canvas.getContext("2d");
  c.scale(ratio, ratio);
  const near = 5;
  const pitch = 640 / columns;
  const tones = [cell, cell, cell, "#ab8bc7", "#77c6af", "#e99a57"];
  const opacity = [0.68, 0.57, 0.49, 0.8, 0.81, 0.77];
  for (let row = 3; row < 155; row++) {
    let slab = function(x, z, width, depth, tone) {
      const a = near / z, b = near / (z + depth);
      const left = x * pitch, right = (x + width) * pitch;
      const mid = sheetWidth / 2, path = paths[tone];
      path.moveTo(mid + left * a, depthScale * a);
      path.lineTo(mid + right * a, depthScale * a);
      path.lineTo(mid + right * b, depthScale * b);
      path.lineTo(mid + left * b, depthScale * b);
      path.closePath();
    };
    const half = Math.ceil(sheetWidth * (row + 1) / (2 * pitch * near));
    const span = row % 16 === 0 ? 0.29 : row % 8 === 0 ? 0.58 : 0.93;
    const paths = tones.map(() => new Path2D());
    for (let col = -half; col <= half; col++) {
      const hash = Math.abs(col * 37 ^ row * 59), width = col % 4 === 0 ? 0.73 : 0.91;
      if (row < 12) {
        for (let stripe = 0; stripe < 8; stripe++) {
          const z = row + 0.08 + stripe * span / 8;
          const length = width * (0.48 + 0.5 * ((hash + stripe * 7) % 11) / 10);
          slab(col + 0.04, z, length * 0.43, span * 0.064, 0);
          slab(col + 0.04 + length * 0.43, z, length * 0.36, span * 0.064, 1 + (hash + stripe) % 3);
          slab(col + 0.04 + length * 0.79, z, length * 0.21, span * 0.064, 3 + (hash + stripe) % 3);
        }
      } else {
        slab(col + 0.035, row + 0.045, width, span, hash % 3);
      }
    }
    paths.forEach((path, tone) => {
      c.globalAlpha = opacity[tone];
      c.fillStyle = tones[tone];
      c.fill(path);
    });
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "destination-in";
  const haze = c.createLinearGradient(0, 0, 0, 68);
  haze.addColorStop(0, "transparent");
  haze.addColorStop(0.2, "#ffffff40");
  haze.addColorStop(0.72, "#ffffffec");
  haze.addColorStop(1, "white");
  c.fillStyle = haze;
  c.fillRect(0, 0, sheetWidth, sheetHeight);
  return canvas;
}
function getLayer(ctx, props) {
  const transform = ctx.getTransform();
  const ratio = Math.max(1, Math.min(3, Math.hypot(transform.a, transform.b)));
  const columns = Math.max(4, Math.min(25, Number(props.columns) || 9));
  const previous = cache.get(ctx.canvas);
  if (previous?.ratio === ratio && previous.columns === columns && previous.cell === props.cell) return previous;
  const texture = projectPlane(ctx, props.cell, columns, ratio);
  const layer = surface(ctx, Math.round(640 * ratio), Math.round(360 * ratio));
  const brush = layer.getContext("2d");
  brush.setTransform(layer.width / 640, 0, 0, layer.height / 360, 0, 0);
  const value = { ratio, columns, cell: props.cell, texture, layer, brush };
  cache.set(ctx.canvas, value);
  return value;
}
function draw(ctx, seconds, options = {}) {
  const p = { ...defaults, ...options };
  const f = Math.max(0, Math.min(307, seconds * 60));
  const { texture, layer, brush } = getLayer(ctx, p);
  const tilt = 1 - Math.pow(1 - Math.min(1, f / 35), 2.3);
  const horizon = 360 * Math.max(0.14, Math.min(0.55, Number(p.horizon) || 0.31));
  const y = mix(-210, horizon, tilt);
  const dolly = 1 + 0.18 * ease(f, 15, 208) + 0.24 * ease(f, 265, 307);
  const x = 320 - 46 * ease(f, 194, 282) - 17 * ease(f, 265, 307);
  const width = sheetWidth * mix(0.63, 1, tilt) * dolly;
  const height = sheetHeight * (360 - y) / depthScale * dolly;
  const top = Math.max(0, mix(77, horizon, tilt));
  brush.clearRect(0, 0, 640, 360);
  brush.save();
  brush.beginPath();
  brush.rect(0, top, 640, 360 - top);
  brush.clip();
  brush.drawImage(texture, x - width / 2, y, width, height);
  const progress = ease(f, 74, 228);
  if (progress > 0) {
    const front = mix(379, horizon - 14, progress);
    const feather = mix(18, 6, progress);
    const band = brush.createLinearGradient(0, front - feather, 0, front + feather);
    band.addColorStop(0, "transparent");
    band.addColorStop(0.48, p.scan);
    band.addColorStop(1, p.verified);
    brush.globalCompositeOperation = "source-atop";
    brush.fillStyle = band;
    brush.fillRect(0, 0, 640, 360);
  }
  brush.restore();
  ctx.save();
  stage(ctx, p.background);
  ctx.globalAlpha *= 1 - 0.78 * ease(f, 266, 307);
  ctx.drawImage(layer, 0, 0, 640, 360);
  ctx.restore();
}
export {
  component,
  defaults,
  draw
};
