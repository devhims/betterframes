// Hover tiles: one texel per square of the hero grid, holding how far that square has
// lifted into a glass tile (0 flat floor, 1 fully lifted). Each frame eases every square
// toward a cone around the pointer, quickly up and slowly back down, so a moving pointer
// leaves a short trail of tiles behind it. The shade pass draws the tiles.
//
// rgba: r = lift, gba unused.

struct Tiles {
  // Pointer in grid px, measured from the grid's top-left corner.
  pointer: vec2f,
  // Radius of the cone around the pointer, grid px.
  radius: f32,
  // Size of one square, CSS px.
  box: f32,
  // This frame's share of the way to a higher or a lower lift (already scaled by dt).
  rise: f32,
  fall: f32,
  // 1 on the first frame after the grid is resized, so it starts flat.
  reset: f32,
}

@group(0) @binding(0) var prev: texture_2d<f32>;
@group(0) @binding(1) var<uniform> tiles: Tiles;

fn hash21(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

@fragment fn fs_main(@location(0) uv: vec2f, @builtin(position) position: vec4f) -> @location(0) vec4f {
  let cell = vec2i(position.xy);
  let before = select(textureLoad(prev, cell, 0).r, 0.0, tiles.reset > 0.5);
  let centre = (vec2f(cell) + 0.5) * tiles.box;
  let apart = length(centre - tiles.pointer);
  let near = 1.0 - clamp(apart / max(tiles.radius, 1.0), 0.0, 1.0);
  // Only some of the squares around the pointer lift: each has its own threshold, so the
  // closest ones nearly always rise and the outer ring is sparse. The square under the
  // pointer always lifts. A square either lifts fully or not at all; the easing below
  // makes it rise softly.
  let threshold = 0.12 + 0.62 * hash21(vec2f(cell) + vec2f(17.0, 3.0));
  let picked = smoothstep(threshold, threshold + 0.1, near);
  let under = 1.0 - smoothstep(0.5, 0.8, apart / tiles.box);
  let goal = max(picked, under);
  let rate = select(tiles.fall, tiles.rise, goal > before);
  let lift = before + (goal - before) * rate;
  // Snap the tail to zero so resting squares cost nothing in the shade pass.
  return vec4f(select(lift, 0.0, lift < 0.002), 0.0, 0.0, 1.0);
}
