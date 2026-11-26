// The scene behind the glass, in linear HDR at device resolution: a dark
// studio floor under a soft key light from the upper left, a dim slate near
// the light falling off to near black toward the lower right, ruled like
// drafting paper — a fine minor grid and a stronger major grid every few
// cells — so the glass has something to bend. Lines are faint light hairlines
// one device pixel wide, aligned to pixel centres.
//
// rgb = the floor; a = 0 (no emissive detail for the glass to re-tint).

struct Backdrop {
  viewport: vec2f,
  time: f32,
  dim: f32,
  dpr: f32,
  // Better Frames: where this canvas starts on the page (CSS px) and the window height,
  // so the floor light belongs to the page rather than to the canvas, which re-anchors.
  offset: f32,
  screen: f32,
  // Better Frames: which background to draw (0 Studio, 1 Light leaks, 2 Spotlight, 3 Silk, 4 Mesh).
  variant: f32,
}

// Canvas uv to page uv: x across the width, y in window heights from the top of the page.
fn pageUv(uv: vec2f) -> vec2f {
  let screen = max(backdrop.screen, 1.0);
  return vec2f(uv.x, (uv.y * backdrop.viewport.y + backdrop.offset) / screen);
}

@group(0) @binding(0) var<uniform> backdrop: Backdrop;

// Grid pitch (CSS px), how many minor cells make a major one, line widths
// (CSS px; never thinner than a device pixel, fainter instead) and how much
// each layer lights the floor.
const MINOR = 24.0;
const MAJOR_EVERY = 5.0;
const MINOR_WIDTH = 0.5;
const MAJOR_WIDTH = 1.0;
const MINOR_INK = 0.2;
const MAJOR_INK = 0.55;
// Light a line adds on its own, so the grid still shows in the dark corner.
const LINE_GLOW = vec3f(0.0006, 0.00065, 0.0008);
// Linear floor colour right under the light and in the far corner.
const LIT = vec3f(0.03, 0.032, 0.038);
const FAR = vec3f(0.0018, 0.002, 0.0026);
// A faint indigo glow from beyond the lower-right corner, so the far side of
// the floor is deep blue rather than dead black: colour, centre (uv) and
// reach (frame heights).
// Neutral instead of the example's indigo, to match the black-and-white brand.
const ACCENT = vec3f(0.0018, 0.0018, 0.0019);
const ACCENT_AT = vec2f(1.1, 1.2);
const ACCENT_REACH = 1.2;
// The light sits above the upper-left corner, a little off frame.
const LIGHT = vec2f(-0.08, -0.22);
// Distance (in frame heights) over which the light falls to the far colour.
const REACH = 2.1;

fn floorColour(canvasUv: vec2f) -> vec3f {
  let uv = pageUv(canvasUv);
  let aspect = backdrop.viewport.x / max(backdrop.screen, 1.0);
  let d = length((uv - LIGHT) * vec2f(aspect, 1.0)) / REACH;
  // A soft inverse-square-like falloff, eased so the lit corner stays broad.
  let falloff = smoothstep(0.0, 1.0, d);
  let accent = 1.0 - smoothstep(0.0, 1.0, length((uv - ACCENT_AT) * vec2f(aspect, 1.0)) / ACCENT_REACH);
  return mix(LIT, FAR, pow(falloff, 1.15)) + ACCENT * accent;
}

// Distance (device px) from `q` to the nearest line of a grid with this pitch.
fn lineDistance(q: vec2f, pitch: f32) -> f32 {
  let e = abs(fract(q / pitch + 0.5) - 0.5) * pitch;
  return min(e.x, e.y);
}

// Ink of a line `width` device px wide at `dist` device px: a line narrower
// than a pixel stays one pixel wide and fades instead, so its weight holds at
// any DPR.
fn lineInk(dist: f32, width: f32) -> f32 {
  let w = max(width, 1.0);
  return min(width, 1.0) * (1.0 - smoothstep(0.5 * w - 0.5, 0.5 * w + 0.5, dist));
}

// ---- Better Frames backgrounds. All work in page uv: x across the width, y in window
// heights from the top of the page, so they stay put while the canvas re-anchors.

fn hash21(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

fn valueNoise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2f(1.0, 0.0)), u.x),
             mix(hash21(i + vec2f(0.0, 1.0)), hash21(i + vec2f(1.0, 1.0)), u.x), u.y);
}

fn fbm(p: vec2f) -> f32 {
  var v = 0.0;
  var a = 0.5;
  var q = p;
  for (var i = 0; i < 3; i++) {
    v += a * valueNoise(q);
    q = q * 2.03 + vec2f(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

fn pool(p: vec2f, centre: vec2f, aspect: f32, radius: f32) -> f32 {
  let d = (p - centre) * vec2f(aspect, 1.0);
  return exp(-dot(d, d) / radius);
}

// Moving fabric shared by every background: domain-warped noise gives folds of cloth,
// and a wave travels through them so light rolls across each fold. Returns 0 (in the
// shadow of a fold) to 1 (on its lit crest). Speeds are calm but plainly visible.
fn fabric(p: vec2f, aspect: f32, t: f32) -> f32 {
  let q = vec2f(p.x * aspect, p.y) * 1.5;
  let w1 = vec2f(fbm(q + vec2f(0.0, t * 0.11)), fbm(q + vec2f(5.2, 1.3) - vec2f(t * 0.09, 0.0)));
  let w2 = fbm(q + 2.4 * w1 + vec2f(t * 0.07, -t * 0.05));
  let wave = 0.5 + 0.5 * sin((q.x * 1.1 + q.y * 1.7 + w2 * 4.2) * 2.1 - t * 0.7);
  return clamp(pow(wave, 2.2) * (0.55 + 0.6 * w2), 0.0, 1.0);
}

// 1 · Studio: a cool key pool top left and a warm fill bottom right of the first screen.
fn studio(p: vec2f, aspect: f32, t: f32) -> vec3f {
  let a = vec2f(0.22 + 0.08 * sin(t * 0.21), 0.18 + 0.06 * cos(t * 0.17));
  let b = vec2f(0.82 + 0.07 * cos(t * 0.19), 0.78 + 0.08 * sin(t * 0.15));
  let cloth = 0.3 + 1.5 * fabric(p, aspect, t);
  return (vec3f(0.032, 0.035, 0.046) * pool(p, a, aspect, 0.13)
        + vec3f(0.038, 0.031, 0.023) * pool(p, b, aspect, 0.17)) * cloth
        + vec3f(0.006, 0.0062, 0.007) * cloth;
}

// 2 · Light leaks: film light leaks that recur every 1.3 windows down the page,
// alternating cool and warm, each drifting on its own.
fn leaks(p: vec2f, aspect: f32, t: f32) -> vec3f {
  var c = vec3f(0.0);
  let band = floor(p.y / 1.3);
  for (var k = -1.0; k <= 1.0; k += 1.0) {
    let i = band + k;
    let side = select(0.12, 0.88, fract(i * 0.5) > 0.25);
    let x = side + 0.12 * (hash21(vec2f(i, 3.0)) - 0.5) + 0.07 * sin(t * 0.18 + i);
    let y = (i + 0.45) * 1.3 + 0.25 * (hash21(vec2f(i, 7.0)) - 0.5) + 0.06 * cos(t * 0.14 + i);
    let tint = select(vec3f(0.066, 0.054, 0.038), vec3f(0.042, 0.052, 0.072), fract(i * 0.5) > 0.25);
    let strength = select(0.75, 1.25, i < 0.5);
    // Stretched sideways like light spilling across film.
    let d = (p - vec2f(x, y)) * vec2f(aspect * 0.7, 1.4);
    c += tint * strength * exp(-dot(d, d) / 0.11);
  }
  return c * (0.2 + 1.7 * fabric(p, aspect, t * 1.2));
}

// 3 · Spotlight: an overhead stage beam over the hero, widening as it falls, with haze.
fn spotlight(p: vec2f, aspect: f32, t: f32) -> vec3f {
  let width = 0.16 + 0.32 * max(p.y, 0.0);
  let x = (p.x - 0.5 - 0.04 * sin(t * 0.22)) * aspect;
  let beam = exp(-(x * x) / (width * width)) * (1.0 - smoothstep(0.0, 1.5, p.y));
  let haze = 0.2 + 1.4 * fabric(p, aspect, t * 1.2);
  let floorGlow = pool(p, vec2f(0.5, 1.05), aspect, 0.05) * 0.6;
  return vec3f(0.075, 0.076, 0.082) * beam * haze + vec3f(0.032, 0.032, 0.036) * floorGlow;
}

// 4 · Silk: slow, warped bands of grey light, like liquid silk.
fn silk(p: vec2f, aspect: f32, t: f32) -> vec3f {
  let cloth = fabric(p, aspect, t * 1.3);
  let sheen = pow(cloth, 1.6);
  return vec3f(0.006, 0.0062, 0.0075) + vec3f(0.070, 0.072, 0.080) * sheen;
}

// 5 · Mesh: a muted gradient mesh of slate, warm and charcoal, drifting slowly.
fn mesh(p: vec2f, aspect: f32, t: f32) -> vec3f {
  var c = vec3f(0.0);
  var w = 0.0;
  let band = floor(p.y / 1.1);
  var colours = array<vec3f, 4>(
    vec3f(0.030, 0.042, 0.066), vec3f(0.066, 0.042, 0.024),
    vec3f(0.008, 0.009, 0.012), vec3f(0.046, 0.032, 0.058));
  for (var k = -1.0; k <= 1.0; k += 1.0) {
    for (var j = 0; j < 4; j++) {
      let i = band + k;
      let fj = f32(j);
      let centre = vec2f(
        fract(0.2 + 0.31 * fj + 0.17 * i) + 0.09 * sin(t * 0.16 + fj + i),
        (i + 0.25 + 0.17 * fj) * 1.1 + 0.08 * cos(t * 0.13 + fj * 2.0));
      let g = pool(p, centre, aspect, 0.06);
      c += colours[j] * g;
      w += g;
    }
  }
  return c / max(w, 0.6) * (0.55 + 0.9 * fabric(p, aspect, t));
}

fn background(canvasUv: vec2f) -> vec3f {
  let p = pageUv(canvasUv);
  let aspect = backdrop.viewport.x / max(backdrop.screen, 1.0);
  let t = backdrop.time;
  let v = i32(round(backdrop.variant));
  if (v == 1) { return leaks(p, aspect, t); }
  if (v == 2) { return spotlight(p, aspect, t); }
  if (v == 3) { return silk(p, aspect, t); }
  if (v == 4) { return mesh(p, aspect, t); }
  return studio(p, aspect, t);
}

// Grain is off: the background renders at half resolution, where grain reads as blotches,
// and the moving fabric already gives the surface texture.
fn grain(canvasUv: vec2f) -> f32 {
  return 0.0;
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let dpr = max(backdrop.dpr, 1.0);
  let major = MINOR * MAJOR_EVERY;
  // The major grid is centred in the frame, so both edges of the view end on
  // equal part-cells; the minor grid shares its origin. Working in device px
  // with the origin on a pixel centre keeps every hairline on one pixel.
  let origin = floor((backdrop.viewport - floor(backdrop.viewport / major) * major) * 0.5 * dpr) + 0.5;
  let q = uv * backdrop.viewport * dpr - origin;
  let minor = lineInk(lineDistance(q, MINOR * dpr), MINOR_WIDTH * dpr);
  let majorLine = lineInk(lineDistance(q, major * dpr), MAJOR_WIDTH * dpr);
  // Better Frames: no grid lines. Two broad, slowly drifting pools of soft light give the
  // glass something to bend without hairlines competing with the page.
  let ink = 0.0 * max(MINOR_INK * minor, MAJOR_INK * majorLine);
  // The studio key light only suits Studio; the other backgrounds bring their own light.
  let keyLight = select(0.35, 1.0, i32(round(backdrop.variant)) == 0);
  let colour = floorColour(uv) * keyLight * (1.0 + ink) + background(uv) + grain(uv);
  let fade = mix(1.0, 0.9, backdrop.dim);
  return vec4f(colour * fade, 0.0);
}
